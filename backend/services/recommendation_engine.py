from typing import List, Dict, Any

def generate_recommendations(answers_dict: Dict[str, str], assessment_scores: Dict[str, Any] = None) -> List[Dict[str, Any]]:
    """
    Generates actionable, prioritized recommendations based on assessment response rules.
    Priority Levels: HIGH, MEDIUM, LOW
    """
    recommendations = []

    # Rule 1: Two-Factor Authentication
    acc_2fa = answers_dict.get('acc_2fa', 'no').lower()
    if acc_2fa == 'no':
        recommendations.append({
            'id': 'rec_2fa_high',
            'title': 'Enable Two-Factor Authentication (2FA/MFA)',
            'priority': 'HIGH',
            'category': 'Account Security',
            'category_key': 'account_score',
            'description': 'Multi-Factor Authentication blocks over 99% of automated credential stuffing and bot takeover attacks.',
            'action': 'Download an authenticator app (e.g. Bitwarden, Google Authenticator, Aegis) and turn on 2FA for your primary email, cloud storage, and banking logins.'
        })
    elif acc_2fa == 'sometimes':
        recommendations.append({
            'id': 'rec_2fa_med',
            'title': 'Upgrade 2FA from SMS to Authenticator Apps / Hardware Keys',
            'priority': 'MEDIUM',
            'category': 'Account Security',
            'category_key': 'account_score',
            'description': 'SMS-based 2FA is vulnerable to SIM-swapping and SS7 interception.',
            'action': 'Migrate your two-factor verification from phone SMS to TOTP authenticator apps or FIDO2 security keys.'
        })

    # Rule 2: Password Uniqueness
    pwd_unique = answers_dict.get('pwd_unique', 'no').lower()
    if pwd_unique in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_pwd_unique',
            'title': 'Stop Reusing Passwords Across Multiple Accounts',
            'priority': 'HIGH',
            'category': 'Password Security',
            'category_key': 'password_score',
            'description': 'When one service is breached, credential stuffers test your exposed password against hundreds of other platforms.',
            'action': 'Audit your accounts and generate unique, strong passwords for each individual service.'
        })

    # Rule 3: Password Manager
    pwd_manager = answers_dict.get('pwd_manager', 'no').lower()
    if pwd_manager in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_pwd_mgr',
            'title': 'Adopt a Dedicated Password Manager',
            'priority': 'MEDIUM',
            'category': 'Password Security',
            'category_key': 'password_score',
            'description': 'A password manager enables using 20+ character random passphrases without needing to memorize them.',
            'action': 'Set up a reputable password manager (e.g., Bitwarden, 1Password, or KeePassXC) and store your digital vault safely.'
        })

    # Rule 4: Device & OS Updates
    dev_os = answers_dict.get('dev_os_updates', 'no').lower()
    if dev_os in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_os_updates',
            'title': 'Enable Automatic Operating System Updates',
            'priority': 'HIGH',
            'category': 'Device Security',
            'category_key': 'device_score',
            'description': 'Unpatched operating systems contain publicly known vulnerabilities that threat actors exploit for remote code execution.',
            'action': 'Turn on automatic Windows/macOS/mobile updates and restart devices promptly when patches are ready.'
        })

    # Rule 5: Data Backups (3-2-1 Strategy)
    dev_backups = answers_dict.get('dev_backups', 'no').lower()
    if dev_backups in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_backups',
            'title': 'Implement a Regular 3-2-1 Backup Plan',
            'priority': 'HIGH',
            'category': 'Device Security',
            'category_key': 'device_score',
            'description': 'Ransomware or physical drive failures cause irreversible data loss without dependable backups.',
            'action': 'Keep 3 copies of important files on 2 different storage types (e.g. encrypted external drive and secure cloud backup), with 1 stored offsite.'
        })

    # Rule 6: Phishing Awareness - Sender & Link Verification
    phish_links = answers_dict.get('phish_verify_links', 'no').lower()
    phish_sender = answers_dict.get('phish_sender_check', 'no').lower()
    if phish_links in ['no', 'sometimes'] or phish_sender in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_phish_inspection',
            'title': 'Inspect Sender Domains and Hover Over Links',
            'priority': 'HIGH',
            'category': 'Phishing Awareness',
            'category_key': 'phishing_score',
            'description': 'Phishers routinely use lookalike typo-domains and disguised hyperlinks to deceive recipients.',
            'action': 'Always hover over links to inspect the destination URL before clicking, and check the sender\'s full email address rather than just the display name.'
        })

    # Rule 7: Software & Browser Patches
    dev_apps = answers_dict.get('dev_app_updates', 'no').lower()
    if dev_apps in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_app_updates',
            'title': 'Keep Web Browsers and Software Applications Updated',
            'priority': 'MEDIUM',
            'category': 'Device Security',
            'category_key': 'device_score',
            'description': 'Zero-day vulnerabilities in browsers and PDF readers are frequent entry points for malware loaders.',
            'action': 'Enable auto-updates inside your web browser and remove obsolete, unmaintained applications.'
        })

    # Rule 8: Public Wi-Fi Precautions
    browse_wifi = answers_dict.get('browse_public_wifi', 'no').lower()
    if browse_wifi in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_wifi_vpn',
            'title': 'Protect Communications on Public Wi-Fi Networks',
            'priority': 'LOW',
            'category': 'Safe Browsing',
            'category_key': 'browsing_score',
            'description': 'Unencrypted open Wi-Fi networks in airports or cafes allow traffic sniffing and rogue gateway redirection.',
            'action': 'Use mobile cellular data or connect through an encrypted VPN when accessing accounts on public Wi-Fi.'
        })

    # Rule 9: Screen Lock & Timeout
    dev_lock = answers_dict.get('dev_screen_lock', 'no').lower()
    if dev_lock in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_screen_lock',
            'title': 'Configure Screen Lock and Auto-Lock Timeout',
            'priority': 'MEDIUM',
            'category': 'Device Security',
            'category_key': 'device_score',
            'description': 'Leaving laptops or smartphones unlocked allows physical tampering and rapid session hijacking.',
            'action': 'Set an automatic screen lock timer of 5 minutes or less, secured with biometric authentication or a robust PIN.'
        })

    # Rule 10: Untrusted Downloads & Pirated Software
    browse_downloads = answers_dict.get('browse_untrusted_downloads', 'no').lower()
    if browse_downloads in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_untrusted_downloads',
            'title': 'Avoid Cracked Installers and Untrusted Download Sources',
            'priority': 'HIGH',
            'category': 'Safe Browsing',
            'category_key': 'browsing_score',
            'description': 'Pirated media and cracked software are the primary distribution channels for persistent infostealers (e.g. RedLine, Lumma).',
            'action': 'Download applications strictly from official developer websites, open-source repositories, or verified app stores.'
        })

    # Rule 11: Dormant Accounts
    acc_cleanup = answers_dict.get('acc_dormant_cleanup', 'no').lower()
    if acc_cleanup in ['no', 'sometimes']:
        recommendations.append({
            'id': 'rec_dormant_cleanup',
            'title': 'Audit and Deactivate Dormant Online Accounts',
            'priority': 'LOW',
            'category': 'Account Security',
            'category_key': 'account_score',
            'description': 'Old unmonitored accounts with forgotten passwords are prime targets for silent credential stuffing.',
            'action': 'Periodically close unused accounts and revoke third-party OAuth app authorizations.'
        })

    # If the user answered all questions securely, provide positive reinforcement items
    if not recommendations:
        recommendations = [
            {
                'id': 'rec_great_posture_1',
                'title': 'Maintain Continuous Security Vigilance',
                'priority': 'LOW',
                'category': 'Account Security',
                'category_key': 'account_score',
                'description': 'Your cyber hygiene habits are stellar! Continue adhering to zero-trust principles.',
                'action': 'Regularly review security keys and conduct annual recovery phrase audits for your password vault.'
            },
            {
                'id': 'rec_great_posture_2',
                'title': 'Stay Informed on Emerging Social Engineering Tactics',
                'priority': 'LOW',
                'category': 'Phishing Awareness',
                'category_key': 'phishing_score',
                'description': 'AI voice cloning and advanced spear-phishing tactics are evolving rapidly.',
                'action': 'Establish out-of-band verification protocols with family and colleagues for urgent financial requests.'
            }
        ]

    # Sort recommendations by priority: HIGH -> MEDIUM -> LOW
    priority_order = {'HIGH': 0, 'MEDIUM': 1, 'LOW': 2}
    recommendations.sort(key=lambda r: priority_order.get(r['priority'], 3))

    return recommendations
