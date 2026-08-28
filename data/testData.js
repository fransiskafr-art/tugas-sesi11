module.exports = {
  validUser: {
    username: 'standard_user',
    password: 'secret_sauce',
  },
  invalidUsername: {
    username: 'haifarah',
    password: 'secret_sauce',
  },
  wrongPassword: {
    username: 'standard_user',
    password: 'mattmaltese',
  },
  lockedOutUser: {
    username: 'locked_out_user',
    password: 'secret_sauce',
  },
  expectedMessages: {
    invalidCredential: 'Username and password do not match any user in this service',
    lockedOut: 'Sorry, this user has been locked out.',
  },
};
