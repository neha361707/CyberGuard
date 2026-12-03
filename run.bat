@echo off
title CyberGuard - Personal Cyber Hygiene Dashboard
echo ==========================================================
echo Starting CyberGuard Server...
echo ==========================================================
cd /d "%~dp0"
python backend/app.py
pause
