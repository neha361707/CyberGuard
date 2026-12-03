/**
 * CyberGuard Local Password Strength & Entropy Evaluator
 * 100% Client-Side Engine - Zero Network Activity Guaranteed
 */
class PasswordChecker {
  static COMMON_WEAK_PATTERNS = [
    'password', '123456', '12345678', '123456789', 'admin', 'qwerty', 'welcome',
    'letmein', 'monkey', 'football', 'master', 'dragon', 'iloveyou', 'starwars',
    'shadow', 'sunshine', 'princess', 'solo', 'access', 'computer', 'trustno1',
    'cyberguard', 'secret', 'hunter2', 'pass123', 'admin123', 'root'
  ];

  static evaluate(password) {
    if (!password || typeof password !== 'string') {
      return {
        score: 0,
        level: 'EMPTY',
        tier: 0, // 0 to 4
        color: '#64748b',
        entropy: 0,
        crackTime: 'Instant',
        checks: {
          length: false,
          lengthGood: false,
          hasLower: false,
          hasUpper: false,
          hasNumber: false,
          hasSpecial: false,
          noCommonWord: true,
          noSequential: true,
          noRepeated: true
        },
        warnings: [],
        suggestions: ['Enter a password to inspect its security posture.']
      };
    }

    const length = password.length;
    const hasLower = /[a-z]/.test(password);
    const hasUpper = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    // Calculate Character Pool Size (N)
    let poolSize = 0;
    if (hasLower) poolSize += 26;
    if (hasUpper) poolSize += 26;
    if (hasNumber) poolSize += 10;
    if (hasSpecial) poolSize += 33;

    // Calculate Shannon Entropy: E = L * log2(N)
    const entropy = poolSize > 0 ? Math.round(length * (Math.log(poolSize) / Math.log(2))) : 0;

    // Pattern Checks
    const lowerPwd = password.toLowerCase();
    const hasCommonWord = this.COMMON_WEAK_PATTERNS.some(pat => lowerPwd.includes(pat));
    const hasSequential = /1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|defg|qwer|asdf|zxcv/i.test(password);
    const hasRepeated = /(.)\1{2,}/.test(password); // 3+ identical consecutive chars

    // Base scoring criteria
    let points = 0;
    const warnings = [];
    const suggestions = [];

    // Length evaluation
    if (length < 8) {
      points += 10;
      warnings.push('Password is critically short (under 8 characters).');
      suggestions.push('Increase length to at least 12–16 characters.');
    } else if (length < 12) {
      points += 25;
      suggestions.push('Extending beyond 14 characters exponentially increases resistance to brute-forcing.');
    } else if (length < 16) {
      points += 40;
    } else {
      points += 50;
    }

    // Character diversity
    let charTypes = 0;
    if (hasLower) { points += 10; charTypes++; }
    if (hasUpper) { points += 10; charTypes++; }
    if (hasNumber) { points += 10; charTypes++; }
    if (hasSpecial) { points += 15; charTypes++; }

    // Deductions for dangerous patterns
    if (hasCommonWord) {
      points -= 35;
      warnings.push('Contains predictable dictionary words or popular patterns.');
      suggestions.push('Avoid using common words or names found in dictionaries.');
    }

    if (hasSequential) {
      points -= 20;
      warnings.push('Contains consecutive keyboard or numerical sequences (e.g. "1234", "qwerty").');
      suggestions.push('Replace sequential keys with random words or characters.');
    }

    if (hasRepeated) {
      points -= 15;
      warnings.push('Contains 3 or more repeated identical characters.');
      suggestions.push('Avoid repetitive character runs (e.g. "aaa", "999").');
    }

    if (charTypes < 3 && length < 14) {
      suggestions.push('Combine uppercase, lowercase, numbers, and symbols.');
    }

    // Clamp score
    points = Math.max(5, Math.min(100, points));

    // Determine Tier & Crack Time
    let level = 'WEAK';
    let tier = 1;
    let color = '#f43f5e'; // Rose
    let crackTime = '< 1 second';

    if (entropy < 35 || points < 40 || hasCommonWord) {
      level = 'WEAK';
      tier = 1;
      color = '#f43f5e';
      crackTime = 'Instant (under 1 second)';
    } else if (entropy < 55 || points < 65) {
      level = 'MODERATE';
      tier = 2;
      color = '#f59e0b'; // Amber
      crackTime = 'A few hours to days';
    } else if (entropy < 75 || points < 85) {
      level = 'STRONG';
      tier = 3;
      color = '#06b6d4'; // Cyan
      crackTime = 'Several months to years';
    } else {
      level = 'VERY STRONG';
      tier = 4;
      color = '#10b981'; // Emerald
      crackTime = 'Centuries (Mathematically Infeasible)';
    }

    if (suggestions.length === 0) {
      suggestions.push('Excellent password structure! Consider using a password manager for safe storage.');
    }

    return {
      score: points,
      level,
      tier,
      color,
      entropy,
      crackTime,
      checks: {
        length: length >= 8,
        lengthGood: length >= 12,
        hasLower,
        hasUpper,
        hasNumber,
        hasSpecial,
        noCommonWord: !hasCommonWord,
        noSequential: !hasSequential,
        noRepeated: !hasRepeated
      },
      warnings,
      suggestions
    };
  }

  /**
   * Generates a cryptographically strong random password or multi-word passphrase
   */
  static generateRandomPassword(length = 16, includeSpecial = true) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789' + (includeSpecial ? '!@#$%^&*()_+-=[]{}|;:,.<>?' : '');
    const array = new Uint32Array(length);
    window.crypto.getRandomValues(array);
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars[array[i] % chars.length];
    }
    return result;
  }
}

window.PasswordChecker = PasswordChecker;
