from flask import Blueprint, request, jsonify
from datetime import datetime, timezone
from backend.database.db import db
from backend.models.checklist import ChecklistItem
from backend.services.seed_data import DEFAULT_CHECKLIST_ITEMS
from backend.utils.auth_middleware import token_required

checklist_bp = Blueprint('checklist', __name__, url_prefix='/api/checklist')

@checklist_bp.route('', methods=['GET'])
@token_required
def get_checklist(current_user):
    items = ChecklistItem.query.filter_by(user_id=current_user.id).order_by(ChecklistItem.id.asc()).all()

    # If user has no items (e.g. legacy or edge case), initialize defaults
    if not items:
        for default_item in DEFAULT_CHECKLIST_ITEMS:
            item = ChecklistItem(
                user_id=current_user.id,
                item_key=default_item['item_key'],
                title=default_item['title'],
                category=default_item['category'],
                description=default_item['description'],
                completed=False
            )
            db.session.add(item)
        db.session.commit()
        items = ChecklistItem.query.filter_by(user_id=current_user.id).order_by(ChecklistItem.id.asc()).all()

    total_count = len(items)
    completed_count = sum(1 for item in items if item.completed)
    progress_percentage = round((completed_count / total_count * 100), 1) if total_count > 0 else 0

    return jsonify({
        'total_items': total_count,
        'completed_count': completed_count,
        'progress_percentage': progress_percentage,
        'items': [item.to_dict() for item in items]
    }), 200


@checklist_bp.route('/<int:item_id>', methods=['PUT'])
@token_required
def update_checklist_item(current_user, item_id):
    item = ChecklistItem.query.filter_by(id=item_id, user_id=current_user.id).first()
    if not item:
        return jsonify({'error': 'Checklist item not found'}), 404

    data = request.get_json() or {}
    if 'completed' in data:
        item.completed = bool(data['completed'])
    else:
        # Toggle if completed not explicitly specified
        item.completed = not item.completed

    item.updated_at = datetime.now(timezone.utc)
    db.session.commit()

    # Re-evaluate total progress
    all_items = ChecklistItem.query.filter_by(user_id=current_user.id).all()
    total_count = len(all_items)
    completed_count = sum(1 for i in all_items if i.completed)
    progress_percentage = round((completed_count / total_count * 100), 1) if total_count > 0 else 0

    return jsonify({
        'message': 'Checklist item updated',
        'item': item.to_dict(),
        'completed_count': completed_count,
        'total_items': total_count,
        'progress_percentage': progress_percentage
    }), 200


@checklist_bp.route('/reset', methods=['POST'])
@token_required
def reset_checklist(current_user):
    ChecklistItem.query.filter_by(user_id=current_user.id).delete()
    for default_item in DEFAULT_CHECKLIST_ITEMS:
        item = ChecklistItem(
            user_id=current_user.id,
            item_key=default_item['item_key'],
            title=default_item['title'],
            category=default_item['category'],
            description=default_item['description'],
            completed=False
        )
        db.session.add(item)
    db.session.commit()

    items = ChecklistItem.query.filter_by(user_id=current_user.id).order_by(ChecklistItem.id.asc()).all()
    return jsonify({
        'message': 'Checklist reset to defaults',
        'total_items': len(items),
        'completed_count': 0,
        'progress_percentage': 0.0,
        'items': [item.to_dict() for item in items]
    }), 200
