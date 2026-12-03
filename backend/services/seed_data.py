"""
CyberGuard Seed and Static Educational Data
Includes:
- Assessment questions across 5 core security categories
- 10 realistic phishing quiz scenarios
- 12 personal cyber hygiene checklist items
"""

ASSESSMENT_QUESTIONS = [
    # Category A: Password Security (Weight: 25%)
    {
        "id": "pwd_unique",
        "category": "password_score",
        "category_name": "Password Security",
        "question": "Do you use unique passwords for all your important accounts?",
        "description": "Reusing passwords across services makes all accounts vulnerable if a single site is breached (Credential Stuffing).",
        "options": [
            {"label": "Yes, every account has a distinct password", "value": "yes", "score": 1.0},
            {"label": "Sometimes / only for sensitive accounts", "value": "sometimes", "score": 0.5},
            {"label": "No, I reuse similar or identical passwords", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "pwd_length",
        "category": "password_score",
        "category_name": "Password Security",
        "question": "Do you use long passwords or multi-word passphrases (12+ characters)?",
        "description": "Password length exponentially increases the entropy and computational time required to brute-force a hash.",
        "options": [
            {"label": "Yes, always 12+ characters or passphrases", "value": "yes", "score": 1.0},
            {"label": "Sometimes / only 8 to 11 characters", "value": "sometimes", "score": 0.5},
            {"label": "No, mostly short passwords (<8 characters)", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "pwd_personal_info",
        "category": "password_score",
        "category_name": "Password Security",
        "question": "Do you avoid using easily guessed personal info (birthdays, pet names, family names) in passwords?",
        "description": "Attackers leverage Open Source Intelligence (OSINT) from social media to generate targeted password dictionaries.",
        "options": [
            {"label": "Yes, I never use personal details in passwords", "value": "yes", "score": 1.0},
            {"label": "Sometimes I include slight personal variations", "value": "sometimes", "score": 0.5},
            {"label": "No, I frequently use pet names, birthdates, or phone numbers", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "pwd_manager",
        "category": "password_score",
        "category_name": "Password Security",
        "question": "Do you use a trusted password manager to generate and store credentials?",
        "description": "Password managers allow using complex, non-reusable 20+ character passwords without memory burden.",
        "options": [
            {"label": "Yes, I use a dedicated password manager", "value": "yes", "score": 1.0},
            {"label": "Sometimes / I rely only on browser auto-fill", "value": "sometimes", "score": 0.5},
            {"label": "No, I write them down or remember them", "value": "no", "score": 0.0}
        ]
    },

    # Category B: Account Security (Weight: 25%)
    {
        "id": "acc_2fa",
        "category": "account_score",
        "category_name": "Account Security",
        "question": "Do you have Two-Factor Authentication (2FA/MFA) enabled on your primary email, banking, and social accounts?",
        "description": "MFA blocks over 99% of automated account takeover attempts even if the master password is leaked.",
        "options": [
            {"label": "Yes, enabled on all key services via Authenticator/Hardware key", "value": "yes", "score": 1.0},
            {"label": "Only on banking or select accounts via SMS", "value": "sometimes", "score": 0.5},
            {"label": "No, 2FA is not enabled anywhere", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "acc_activity_alerts",
        "category": "account_score",
        "category_name": "Account Security",
        "question": "Do you review security alerts, active login sessions, and new device sign-in emails?",
        "description": "Promptly investigating unknown session notices allows immediate session revocation before damage occurs.",
        "options": [
            {"label": "Yes, I investigate unexpected session alerts immediately", "value": "yes", "score": 1.0},
            {"label": "Occasionally check when prompted", "value": "sometimes", "score": 0.5},
            {"label": "No, I ignore or dismiss login notifications", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "acc_dormant_cleanup",
        "category": "account_score",
        "category_name": "Account Security",
        "question": "Do you delete or deactivate old, unused accounts and third-party app permissions?",
        "description": "Dormant accounts expand your digital attack surface and remain vulnerable to silent credential leaks.",
        "options": [
            {"label": "Yes, I regularly audit and close unused accounts", "value": "yes", "score": 1.0},
            {"label": "Rarely / Only when reminded", "value": "sometimes", "score": 0.5},
            {"label": "No, I leave all old accounts open and unmonitored", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "acc_no_sharing",
        "category": "account_score",
        "category_name": "Account Security",
        "question": "Do you avoid sharing your personal account credentials with friends or coworkers?",
        "description": "Credential sharing bypasses access control logs and exposes secrets through third-party device compromises.",
        "options": [
            {"label": "Yes, I never share passwords or login tokens", "value": "yes", "score": 1.0},
            {"label": "Occasionally share streaming or non-critical logins", "value": "sometimes", "score": 0.5},
            {"label": "No, I often share accounts via chat or email", "value": "no", "score": 0.0}
        ]
    },

    # Category C: Device Security (Weight: 20%)
    {
        "id": "dev_os_updates",
        "category": "device_score",
        "category_name": "Device Security",
        "question": "Is your operating system (Windows, macOS, Android, iOS) set to install security updates automatically?",
        "description": "Vendors patch zero-day vulnerabilities in OS kernels regularly; unpatched systems are vulnerable to remote code execution.",
        "options": [
            {"label": "Yes, automatic updates are always on and applied promptly", "value": "yes", "score": 1.0},
            {"label": "I update manually, but often postpone updates for weeks", "value": "sometimes", "score": 0.5},
            {"label": "No, I disable updates or use outdated legacy OS versions", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "dev_app_updates",
        "category": "device_score",
        "category_name": "Device Security",
        "question": "Do you regularly update your web browsers and installed software applications?",
        "description": "Browser vulnerabilities are among the most common infection vectors for drive-by malware downloads.",
        "options": [
            {"label": "Yes, browsers and software are constantly kept updated", "value": "yes", "score": 1.0},
            {"label": "Only update when an app forces me to", "value": "sometimes", "score": 0.5},
            {"label": "No, I rarely or never update installed software", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "dev_screen_lock",
        "category": "device_score",
        "category_name": "Device Security",
        "question": "Do you protect your laptop and smartphone with a PIN, password, or biometric screen lock with auto-lock timeout?",
        "description": "Physical security prevents unauthorized access, data exfiltration, or rogue session hijacking if a device is unattended.",
        "options": [
            {"label": "Yes, PIN/Biometric enabled with short auto-lock timeout", "value": "yes", "score": 1.0},
            {"label": "Lock enabled but timeout is long (15+ mins)", "value": "sometimes", "score": 0.5},
            {"label": "No screen lock or password on my primary devices", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "dev_backups",
        "category": "device_score",
        "category_name": "Device Security",
        "question": "Do you maintain regular backups of important files (cloud storage or encrypted external drive)?",
        "description": "Backups ensure complete resilience against ransomware extortion, hardware failure, and catastrophic device loss.",
        "options": [
            {"label": "Yes, regular automated cloud/offline backups", "value": "yes", "score": 1.0},
            {"label": "Occasional manual backups once or twice a year", "value": "sometimes", "score": 0.5},
            {"label": "No backups at all; data exists only in one place", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "dev_security_software",
        "category": "device_score",
        "category_name": "Device Security",
        "question": "Do you keep built-in or reputable security protection (Windows Defender / Antivirus / Firewall) enabled?",
        "description": "Real-time behavioral protection catches malicious execution before payloads deploy persistence mechanisms.",
        "options": [
            {"label": "Yes, built-in or reputable security protection is always active", "value": "yes", "score": 1.0},
            {"label": "Active but occasionally disabled for game mods or scripts", "value": "sometimes", "score": 0.5},
            {"label": "No, security protection is completely disabled", "value": "no", "score": 0.0}
        ]
    },

    # Category D: Phishing Awareness (Weight: 20%)
    {
        "id": "phish_verify_links",
        "category": "phishing_score",
        "category_name": "Phishing Awareness",
        "question": "Do you inspect sender email addresses and hover over URLs before clicking links in unexpected messages?",
        "description": "Attackers use lookalike domains (typosquatting) and disguised anchor text to redirect users to phishing portals.",
        "options": [
            {"label": "Yes, I inspect actual domain addresses and headers carefully", "value": "yes", "score": 1.0},
            {"label": "Sometimes, only if an email looks obviously suspicious", "value": "sometimes", "score": 0.5},
            {"label": "No, I click links directly without checking URLs", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "phish_sender_check",
        "category": "phishing_score",
        "category_name": "Phishing Awareness",
        "question": "Do you verify the authenticity of unexpected urgent messages claiming to be from banks, tax authorities, or IT support?",
        "description": "Social engineers create artificial urgency ('Account suspended in 24 hours!') to short-circuit critical thinking.",
        "options": [
            {"label": "Yes, I contact the organization independently via official channels", "value": "yes", "score": 1.0},
            {"label": "Sometimes I hesitate but eventually follow the email prompts", "value": "sometimes", "score": 0.5},
            {"label": "No, I react immediately to urgent warning notices", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "phish_attachments",
        "category": "phishing_score",
        "category_name": "Phishing Awareness",
        "question": "Do you avoid opening unexpected email attachments (e.g. .zip, .exe, macro-enabled .docm, or unfamiliar invoices)?",
        "description": "Email attachments remain the leading distribution vector for trojans, info-stealers, and ransomware loaders.",
        "options": [
            {"label": "Yes, I never open unsolicited or unexpected attachments", "value": "yes", "score": 1.0},
            {"label": "I open them if the subject line mentions an invoice or receipt", "value": "sometimes", "score": 0.5},
            {"label": "No, I open attachments from any sender without verification", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "phish_credential_requests",
        "category": "phishing_score",
        "category_name": "Phishing Awareness",
        "question": "Do you reject any direct requests to reveal your OTP, PIN, password, or security codes over phone, chat, or email?",
        "description": "Legitimate service providers and banks will never request your secret one-time codes or account passwords.",
        "options": [
            {"label": "Yes, I never disclose secret OTPs or passwords to anyone", "value": "yes", "score": 1.0},
            {"label": "I might share if the caller sounds convincing or authoritative", "value": "sometimes", "score": 0.5},
            {"label": "No, I share codes when asked by perceived support agents", "value": "no", "score": 0.0}
        ]
    },

    # Category E: Safe Browsing (Weight: 10%)
    {
        "id": "browse_domain_check",
        "category": "browsing_score",
        "category_name": "Safe Browsing",
        "question": "Do you verify the browser address bar (HTTPS lock, exact domain spelling) before entering sensitive credentials?",
        "description": "Checking the URL protects against homograph attacks where Cyrillic letters mimic Latin alphabets.",
        "options": [
            {"label": "Yes, I confirm the exact domain and HTTPS lock", "value": "yes", "score": 1.0},
            {"label": "Only glance if the website design looks unfamiliar", "value": "sometimes", "score": 0.5},
            {"label": "No, I never check the URL bar", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "browse_untrusted_downloads",
        "category": "browsing_score",
        "category_name": "Safe Browsing",
        "question": "Do you avoid downloading cracked software, pirated media, or browser extensions from third-party sites?",
        "description": "Cracked installers are commonly bundled with stealth keyloggers and cryptocurrency miners.",
        "options": [
            {"label": "Yes, I download exclusively from verified official stores and publishers", "value": "yes", "score": 1.0},
            {"label": "Occasionally download pirated media or free software utilities", "value": "sometimes", "score": 0.5},
            {"label": "Frequently use torrents, crack sites, or unverified repos", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "browse_public_wifi",
        "category": "browsing_score",
        "category_name": "Safe Browsing",
        "question": "Do you avoid conducting banking or transmitting sensitive data on open, unencrypted public Wi-Fi networks?",
        "description": "Open Wi-Fi allows adversary-in-the-middle (AitM) packet sniffing and rogue access point deception (Evil Twin).",
        "options": [
            {"label": "Yes, I use mobile data or a trusted VPN on public networks", "value": "yes", "score": 1.0},
            {"label": "I browse casually but try not to make major purchases", "value": "sometimes", "score": 0.5},
            {"label": "No, I freely bank and log into sensitive accounts on open public Wi-Fi", "value": "no", "score": 0.0}
        ]
    },
    {
        "id": "browse_permission_prompts",
        "category": "browsing_score",
        "category_name": "Safe Browsing",
        "question": "Do you block unnecessary browser permission requests (notifications, location, camera, clipboard) on websites?",
        "description": "Rogue push notification subscriptions are used to flood desktops with deceptive malware alerts.",
        "options": [
            {"label": "Yes, I deny permissions unless strictly essential for a trusted service", "value": "yes", "score": 1.0},
            {"label": "Sometimes click accept without reading the prompt", "value": "sometimes", "score": 0.5},
            {"label": "No, I accept all pop-ups and permission prompts", "value": "no", "score": 0.0}
        ]
    }
]


PHISHING_QUIZ_QUESTIONS = [
    {
        "id": 1,
        "title": "Urgent Bank Security Alert",
        "scenario": "You receive an SMS alert: 'URGENT: Your FirstBank account has been temporarily restricted due to unauthorized login attempts. Click https://firstbank-secure-verify.net/unlock immediately to restore access within 2 hours.'",
        "options": [
            "Click the link immediately to prevent your account from being permanently locked.",
            "Reply to the SMS with your debit card number and PIN to verify your identity.",
            "Ignore the link and verify your account status directly via the official bank mobile app or customer service phone number.",
            "Forward the link to your family members so they can check if their accounts are also locked."
        ],
        "correct_option": 2,
        "explanation": "Banks never send urgent SMS links with unofficial domains (like 'firstbank-secure-verify.net'). Scammers create artificial urgency to induce panic and steal credentials.",
        "security_tip": "Always navigate directly to official banking apps or verified bookmark URLs instead of following message links."
    },
    {
        "id": 2,
        "title": "IT Helpdesk Password Expiration",
        "scenario": "An email arrives from 'helpdesk@company-support-desk.com' with the subject 'ACTION REQUIRED: Your company email password expires in 2 hours'. It asks you to click a button to keep your current password.",
        "options": [
            "Click the button and enter your existing password to prevent expiration.",
            "Inspect the sender's email domain, recognize it does not match your company's actual internal domain, and report it to your security team.",
            "Forward the email to all colleagues to warn them their passwords might expire too.",
            "Reply with your password in plain text asking IT to renew it on your behalf."
        ],
        "correct_option": 1,
        "explanation": "The email domain 'company-support-desk.com' is an external spoofed domain. Legitimate IT departments have internal self-service portals and do not require entering old passwords on external links.",
        "security_tip": "Always verify sender domain headers. A legitimate internal communication will come from your exact organization domain."
    },
    {
        "id": 3,
        "title": "Missed Package Delivery Notice",
        "scenario": "You get a text message: 'PostalExpress: Package #PX-9821 could not be delivered due to an incorrect address. A $1.50 redelivery fee is required. Update details here: http://postal-parcel-track24.top/update'",
        "options": [
            "Pay the $1.50 fee right away because it's a small amount and you don't want to lose the package.",
            "Enter your credit card details and your Social Security/ID number on the page.",
            "Do not click the link. If expecting a package, track it using the original tracking code on the carrier's verified official portal.",
            "Call the phone number that sent the SMS and read your credit card info to the operator."
        ],
        "correct_option": 2,
        "explanation": "Package delivery scams ('smishing') charge nominal fees ($1-$2) simply to harvest full credit card numbers, CVVs, and billing addresses.",
        "security_tip": "Courier services do not hold packages over tiny unverified online fees sent from randomized numbers."
    },
    {
        "id": 4,
        "title": "Executive Gift Card Emergency",
        "scenario": "You receive an email apparently from your CEO or College Dean sent from 'ceo.personal.exec@gmail.com' stating: 'I am currently in an all-day confidential meeting. I urgently need you to purchase five $100 Apple gift cards and send me photos of the claim codes.'",
        "options": [
            "Buy the gift cards immediately using your own money to impress leadership.",
            "Realize this is a classic Business Email Compromise (BEC) / Impersonation scam; verify through a secondary known channel (e.g. phone call or in-person).",
            "Reply asking if $500 gift cards would be better.",
            "Send your company credit card details directly in response."
        ],
        "correct_option": 1,
        "explanation": "Attackers regularly impersonate executives or professors using external Gmail accounts, claiming urgency and inability to speak on the phone to steal untraceable gift card codes.",
        "security_tip": "Any request demanding gift card purchases or wire transfers via email is almost certainly fraudulent."
    },
    {
        "id": 5,
        "title": "Shared Google Doc from Unknown Contact",
        "scenario": "You receive an email stating that 'user8492@gmail.com' has shared a document titled 'Confidential_Bonus_Allocation_2026.docx'. Clicking the link opens a login page that looks like Microsoft 365 asking for your credentials.",
        "options": [
            "Log in with your corporate Microsoft credentials to view the bonus document.",
            "Recognize the mismatch (a Google Doc notification redirecting to a Microsoft login prompt) as a credential harvester and close the tab.",
            "Enter fake credentials multiple times to test if the website is legitimate.",
            "Download the attachment to your desktop and run any embedded macros."
        ],
        "correct_option": 1,
        "explanation": "Phishers use lure titles like 'Salary' or 'Bonus' to trigger curiosity, and host phishing landing pages disguised as familiar SSO login portals.",
        "security_tip": "Never enter credentials into login pages opened via unsolicited document links from unknown contacts."
    },
    {
        "id": 6,
        "title": "Unsolicited Overdue Invoice Attachment",
        "scenario": "An email arrives from 'billing@supplier-vendor-hub.com' with an attached file named 'Overdue_Invoice_9481.pdf.exe'. The body claims legal action will be taken unless paid today.",
        "options": [
            "Double click the attachment to see what services were billed.",
            "Notice the double extension '.pdf.exe', which disguises an executable malicious payload as a document, and delete/report the email.",
            "Rename the file to '.pdf' and open it.",
            "Forward the file to the accounting department without warning."
        ],
        "correct_option": 1,
        "explanation": "The file has a double extension (.pdf.exe). Windows may hide known extensions by default, masking dangerous executable malware (.exe) as an innocent PDF.",
        "security_tip": "Enable 'Show File Name Extensions' in your OS and never run executable files received in unsolicited emails."
    },
    {
        "id": 7,
        "title": "Social Media Account Copyright Violation",
        "scenario": "A direct message from 'Instagram Support Verification' claims: 'Your account has violated copyright terms and will be deleted in 24 hours. Appeal here: http://ig-support-appeal-center.co/form'.",
        "options": [
            "Click the appeal link and enter your Instagram username and password.",
            "Realize official platforms never handle copyright strikes through third-party direct message links with generic domains.",
            "Provide your two-factor authentication backup codes in the appeal form.",
            "Share the link with friends asking them to vouch for your account."
        ],
        "correct_option": 1,
        "explanation": "Social media platforms provide in-app notification centers and official account status menus. They never send DM warnings redirecting to generic domains.",
        "security_tip": "Check account standing strictly inside the official app settings under Security or Account Status."
    },
    {
        "id": 8,
        "title": "Free Public Wi-Fi Portal Prompt",
        "scenario": "At an airport, you connect to a Wi-Fi network named 'Free_Airport_HighSpeed_WiFi'. A pop-up page asks you to 'Log in with your Google or Apple ID password' to get 60 minutes of internet access.",
        "options": [
            "Enter your primary Google account password to receive free Wi-Fi.",
            "Refuse to enter sensitive account passwords on captive portals; legitimate public Wi-Fi requires at most an email or terms agreement, never your actual account passwords.",
            "Provide your banking credentials instead.",
            "Disable your firewall to ensure connection speed."
        ],
        "correct_option": 1,
        "explanation": "Rogue Wi-Fi access points (Evil Twin attacks) mimic airport hotspots to capture cleartext credentials entered on spoofed captive portal login screens.",
        "security_tip": "Never provide account passwords to access Wi-Fi networks. Use cellular data or an encrypted VPN on public hotspots."
    },
    {
        "id": 9,
        "title": "Cryptocurrency Investment Giveaway",
        "scenario": "A comment under a popular tech video from an account with a verified-looking avatar says: 'Elon Musk is hosting a celebration! Send 0.1 ETH to this address and you will instantly receive 0.5 ETH back. Visit promo-event-giveaway.io'.",
        "options": [
            "Send 0.1 ETH immediately to multiply your cryptocurrency.",
            "Understand that no legitimate entity gives away free cryptocurrency in exchange for advance deposits; this is a 100% advance-fee scam.",
            "Send a smaller test amount like 0.01 ETH to see if they send anything back.",
            "Share your wallet recovery seed phrase on the promo website."
        ],
        "correct_option": 1,
        "explanation": "Cryptocurrency 'multiplier' giveaways are classic advance-fee scams. Blockchain transactions are irreversible, and funds sent are instantly lost.",
        "security_tip": "Never send crypto to receive a 'bonus', and NEVER enter your 12/24-word seed phrase into any website."
    },
    {
        "id": 10,
        "title": "Phone Call from 'Tech Support' Detecting Viruses",
        "scenario": "You receive a phone call from someone claiming to be from 'Microsoft Windows Support'. They state your computer is sending malicious errors to their servers and instruct you to download AnyDesk or TeamViewer so they can fix it.",
        "options": [
            "Follow their instructions and grant them remote control of your computer.",
            "Give them your credit card so they can install their security package.",
            "Hang up immediately. Microsoft does not make unsolicited phone calls to individual users regarding computer errors.",
            "Let them connect to your PC as long as you watch what they click."
        ],
        "correct_option": 2,
        "explanation": "Major OS vendors never initiate unsolicited cold calls to consumers regarding malware or errors. Granting remote access allows scammers to install real malware or lock your device with syskey.",
        "security_tip": "Hang up on cold-call tech support. Always seek support through verified vendor contact portals."
    }
]


DEFAULT_CHECKLIST_ITEMS = [
    {
        "item_key": "enable_2fa",
        "title": "Enable Two-Factor Authentication (2FA/MFA)",
        "category": "Account Security",
        "description": "Activate MFA using an Authenticator app (e.g., Google Authenticator, Bitwarden, or Aegis) on your primary email, banking, and social accounts."
    },
    {
        "item_key": "unique_passwords",
        "title": "Use Unique Passwords for Every Account",
        "category": "Password Security",
        "description": "Ensure no password is reused across multiple websites to prevent credential-stuffing attacks from data breaches."
    },
    {
        "item_key": "use_password_manager",
        "title": "Adopt a Trusted Password Manager",
        "category": "Password Security",
        "description": "Store all complex, randomized passwords in an encrypted vault protected by a strong master passphrase."
    },
    {
        "item_key": "update_os",
        "title": "Keep Operating System Updated",
        "category": "Device Security",
        "description": "Enable automatic system updates on Windows, macOS, iOS, or Android to patch critical security vulnerabilities promptly."
    },
    {
        "item_key": "update_browsers_apps",
        "title": "Update Web Browsers and Applications",
        "category": "Device Security",
        "description": "Regularly patch browsers (Chrome, Firefox, Brave, Safari) and third-party software to protect against drive-by exploits."
    },
    {
        "item_key": "enable_screen_lock",
        "title": "Set PIN/Biometric Screen Lock with Auto-Lock",
        "category": "Device Security",
        "description": "Configure screen lock with a short inactivity timeout (under 5 minutes) on all personal laptops and mobile devices."
    },
    {
        "item_key": "backup_important_data",
        "title": "Maintain Regular 3-2-1 Data Backups",
        "category": "Device Security",
        "description": "Keep 3 copies of important files on 2 different media types with 1 copy stored offsite/cloud to defend against ransomware."
    },
    {
        "item_key": "review_account_activity",
        "title": "Review Active Logins & Account Activity",
        "category": "Account Security",
        "description": "Periodically inspect logged-in sessions and connected third-party apps in Google, Apple, and social media settings."
    },
    {
        "item_key": "inspect_email_links",
        "title": "Inspect Senders and Links Before Clicking",
        "category": "Phishing Awareness",
        "description": "Hover over links and verify actual sender email domains to avoid phishing and credential-harvesting traps."
    },
    {
        "item_key": "audit_privacy_settings",
        "title": "Audit Social Media and App Privacy Settings",
        "category": "Safe Browsing",
        "description": "Restrict public profile visibility and limit tracking permissions on search engines, apps, and social platforms."
    },
    {
        "item_key": "secure_home_wifi",
        "title": "Secure Home Wi-Fi Router",
        "category": "Device Security",
        "description": "Change the default router admin password, use WPA3/WPA2 encryption, and disable remote admin management."
    },
    {
        "item_key": "delete_unused_accounts",
        "title": "Remove Dormant and Unused Accounts",
        "category": "Account Security",
        "description": "Deactivate old online services and delete accounts you no longer use to reduce your overall digital attack surface."
    }
]
