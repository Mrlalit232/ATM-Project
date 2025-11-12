class ATMSystem {
  constructor(storageKey = 'atm_data') {
    this.storageKey = storageKey;
    this.state = this.loadFromStorage() || {
      accounts: {
        // Demo account
        '1001': { pin: '1234', balance: 10000 }
      },
      currentAccount: null
    };
  }

  saveToStorage() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    } catch (e) {
      console.error('Failed to save ATM state:', e);
    }
  }

  loadFromStorage() {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      console.error('Failed to load ATM state:', e);
      return null;
    }
  }

  login(accountNo, pin) {
    if (!accountNo || !pin) {
      return { success: false, message: 'Account number and PIN are required.' };
    }

    const acct = this.state.accounts[String(accountNo)];
    if (!acct) {
      return { success: false, message: 'Account not found.' };
    }

    if (String(pin) !== String(acct.pin)) {
      return { success: false, message: 'Incorrect PIN.' };
    }

    this.state.currentAccount = String(accountNo);
    this.saveToStorage();
    return { success: true, message: 'Login successful. Redirecting...' };
  }

  logout() {
    this.state.currentAccount = null;
    this.saveToStorage();
  }

  isLoggedIn() {
    return !!this.state.currentAccount;
  }

  getCurrentAccount() {
    return this.state.currentAccount;
  }

  getAccount(accountNo) {
    return this.state.accounts[String(accountNo)];
  }

  getBalance() {
    const acctNo = this.getCurrentAccount();
    if (!acctNo) return null;
    const acct = this.getAccount(acctNo);
    return acct ? Number(acct.balance) : null;
  }

  deposit(amount) {
    const acctNo = this.getCurrentAccount();
    if (!acctNo) return { success: false, message: 'Not logged in.' };
    amount = Number(amount);
    if (isNaN(amount) || amount <= 0) return { success: false, message: 'Invalid deposit amount.' };

    this.state.accounts[acctNo].balance = Number(this.state.accounts[acctNo].balance) + amount;
    this.saveToStorage();
    const newBal = Number(this.state.accounts[acctNo].balance);
    return { success: true, message: `Deposit successful.`, newBalance: newBal };
  }

  withdraw(amount) {
    const acctNo = this.getCurrentAccount();
    if (!acctNo) return { success: false, message: 'Not logged in.' };
    amount = Number(amount);
    if (isNaN(amount) || amount <= 0) return { success: false, message: 'Invalid withdrawal amount.' };

    const current = Number(this.state.accounts[acctNo].balance);
    if (amount > current) return { success: false, message: 'Insufficient balance.' };

    this.state.accounts[acctNo].balance = current - amount;
    this.saveToStorage();
    const newBal = Number(this.state.accounts[acctNo].balance);
    return { success: true, message: `Withdrawal successful.`, newBalance: newBal };
  }

  changePin(oldPin, newPin) {
    const acctNo = this.getCurrentAccount();
    if (!acctNo) return { success: false, message: 'Not logged in.' };
    const acct = this.getAccount(acctNo);
    if (!acct) return { success: false, message: 'Account not found.' };
    if (String(oldPin) !== String(acct.pin)) return { success: false, message: 'Old PIN is incorrect.' };
    if (!/^[0-9]{4}$/.test(String(newPin))) return { success: false, message: 'New PIN must be 4 digits.' };

    acct.pin = String(newPin);
    this.saveToStorage();
    // For extra safety, logout after PIN change
    this.logout();
    return { success: true, message: 'PIN changed successfully. Please login again.' };
  }

  // Utility for creating accounts (used for testing/demo)
  createAccount(accountNo, pin, initialBalance = 0) {
    if (!accountNo || !pin) return { success: false, message: 'Account number and PIN required.' };
    if (this.state.accounts[String(accountNo)]) return { success: false, message: 'Account already exists.' };
    this.state.accounts[String(accountNo)] = { pin: String(pin), balance: Number(initialBalance) };
    this.saveToStorage();
    return { success: true, message: 'Account created.' };
  }
}

// Expose a global `atm` instance
window.atm = new ATMSystem();

// For convenience in pages that expect a quick API
window.atmAPI = {
  login: (a, p) => window.atm.login(a, p),
  logout: () => window.atm.logout(),
  isLoggedIn: () => window.atm.isLoggedIn(),
  getBalance: () => window.atm.getBalance(),
  deposit: (amt) => window.atm.deposit(amt),
  withdraw: (amt) => window.atm.withdraw(amt),
  changePin: (oldP, newP) => window.atm.changePin(oldP, newP)
};
