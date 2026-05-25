import { accounts } from './accounts.js';
import {
  labelWelcome,
  labelDate,
  labelBalance,
  labelSumIn,
  labelSumOut,
  labelSumInterest,
  labelTimer,
  containerApp,
  containerMovements,
  btnLogin,
  loginForm,
  btnLogout,
  logoutTimerContainer,
  testAccountsContainer,
  btnTransfer,
  btnLoan,
  btnClose,
  btnSort,
  inputLoginUsername,
  inputLoginPin,
  inputTransferTo,
  inputTransferAmount,
  inputLoanAmount,
  inputCloseUsername,
  inputClosePin,
} from './elements.js';

/////////////////////////////////////////////////
/////////////////////////////////////////////////
// BANKIST APP

const displayMovements = function (movements, sort = false) {
  containerMovements.innerHTML = '';

  const movs = sort ? movements.slice().sort((a, b) => a - b) : movements;

  movs.forEach(function (mov, i) {
    const type = mov > 0 ? 'deposit' : 'withdrawal';

    const html = `
      <div class="movements__row">
        <div class="movements__type movements__type--${type}">${
          i + 1
        } ${type}</div>
        
        <div class="movements__value">${mov}€</div>
      </div>
    `;

    containerMovements.insertAdjacentHTML('afterbegin', html);
  });
};

const calcDisplayBalance = function (acc) {
  acc.balance = acc.movements.reduce((acc, mov) => acc + mov, 0);

  labelBalance.textContent = `${acc.balance}€`;
};
// calcDisplayBalance(account1.movements);

const calcDisplaySummary = function (acc) {
  const incomes = acc.movements
    .filter(mov => mov > 0)
    .reduce((acc, mov) => acc + mov, 0);
  labelSumIn.textContent = `${incomes}€`;

  const out = acc.movements
    .filter(mov => mov < 0)
    .reduce((acc, mov) => acc + mov, 0);
  labelSumOut.textContent = `${Math.abs(out)}€`;

  const interest = acc.movements
    .filter(mov => mov > 0)
    .map(deposit => (deposit * acc.interestRate) / 100)
    .filter((int, i, arr) => {
      return int >= 1;
    })
    .reduce((acc, int) => acc + int, 0);
  labelSumInterest.textContent = `${interest}€`;
};
// calcDisplaySummary(account1.movements);

const createUserNames = function (accs) {
  accs.forEach(function (acc) {
    acc.username = acc.owner
      .toLowerCase()
      .split(' ')
      .map(name => name[0])
      .join('');
  });
};

createUserNames(accounts);

const updateUi = function (acc) {
  // Display movements
  displayMovements(acc.movements);
  // Display balance
  calcDisplayBalance(acc);
  // Display summary
  calcDisplaySummary(acc);
};
// Event handlers
let currentAccount;
let logoutTimer;

const resetLogoutTimer = function () {
  if (logoutTimer) clearInterval(logoutTimer);
  logoutTimer = undefined;
  labelTimer.textContent = '05:00';
  logoutTimerContainer.style.display = 'none';
};

const startLogoutTimer = function () {
  let time = 300;

  const tick = function () {
    const min = String(Math.trunc(time / 60)).padStart(2, '0');
    const sec = String(time % 60).padStart(2, '0');

    labelTimer.textContent = `${min}:${sec}`;

    if (time === 0) {
      clearInterval(logoutTimer);
      logoutTimer = undefined;
      currentAccount = undefined;
      containerApp.style.opacity = 0;
      labelWelcome.textContent = 'Log in to get started';
      btnLogout.style.display = 'none';
      loginForm.style.display = 'flex';
      logoutTimerContainer.style.display = 'none';
      testAccountsContainer.style.display = 'block';
      inputLoginUsername.value = inputLoginPin.value = '';
    }

    time -= 1;
  };

  resetLogoutTimer();
  logoutTimerContainer.style.display = 'block';
  tick();
  logoutTimer = setInterval(tick, 1000);
};

resetLogoutTimer();

btnLogin.addEventListener('click', function (e) {
  // Prevent form from submiting
  e.preventDefault();

  currentAccount = accounts.find(
    acc => acc.username === inputLoginUsername.value,
  );

  if (currentAccount?.pin === Number(inputLoginPin.value)) {
    // Display UI and message
    labelWelcome.textContent = `Welcome back ${
      currentAccount.owner.split(' ')[0]
    }`;
    containerApp.style.opacity = 100;
    btnLogout.style.display = 'inline-block';
    loginForm.style.display = 'none';
    logoutTimerContainer.style.display = 'block';
    testAccountsContainer.style.display = 'none';

    // Clear input fields
    inputLoginUsername.value = inputLoginPin.value = '';
    inputLoginPin.blur();

    // Update UI
    updateUi(currentAccount);
    startLogoutTimer();
  }
});

btnLogout.addEventListener('click', function (e) {
  e.preventDefault();
  if (!currentAccount) return;

  currentAccount = undefined;
  resetLogoutTimer();
  containerApp.style.opacity = 0;
  labelWelcome.textContent = 'Log in to get started';
  btnLogout.style.display = 'none';
  loginForm.style.display = 'flex';
  testAccountsContainer.style.display = 'block';
  inputLoginUsername.value = inputLoginPin.value = '';
});

btnTransfer.addEventListener('click', function (e) {
  e.preventDefault();
  if (!currentAccount) return;

  const amount = Number(inputTransferAmount.value);
  const receiverAcc = accounts.find(
    acc => acc.username === inputTransferTo.value,
  );
  inputTransferAmount.value = inputTransferTo.value = '';

  if (
    amount > 0 &&
    receiverAcc &&
    currentAccount.balance >= amount &&
    receiverAcc?.username !== currentAccount.username
  ) {
    // Doing the transfer
    currentAccount.movements.push(-amount);
    receiverAcc.movements.push(amount);

    // Update UI
    updateUi(currentAccount);
  }
});

btnLoan.addEventListener('click', function (e) {
  e.preventDefault();
  if (!currentAccount) return;

  const amount = Number(inputLoanAmount.value);

  if (amount > 0 && currentAccount.movements.some(mov => mov >= amount * 0.1)) {
    // Add movement
    currentAccount.movements.push(amount);
    // Update UI
    updateUi(currentAccount);
  }
  inputLoanAmount.value = '';
});

btnClose.addEventListener('click', function (e) {
  e.preventDefault();
  if (!currentAccount) return;

  if (
    inputCloseUsername.value === currentAccount.username &&
    Number(inputClosePin.value) === currentAccount.pin
  ) {
    const index = accounts.findIndex(
      acc => acc.username === currentAccount.username,
    );

    // Delete account
    accounts.splice(index, 1);
    // hide UI
    containerApp.style.opacity = 0;
    labelWelcome.textContent = 'Log in to get started';
    btnLogout.style.display = 'none';
    loginForm.style.display = 'flex';
    logoutTimerContainer.style.display = 'none';
    testAccountsContainer.style.display = 'block';
  }
  inputCloseUsername.value = inputClosePin.value = '';
});

let sorted = false;
btnSort.addEventListener('click', function (e) {
  e.preventDefault();
  if (!currentAccount) return;
  displayMovements(currentAccount.movements, !sorted);
  sorted = !sorted;
});
