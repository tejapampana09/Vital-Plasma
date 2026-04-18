const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validatePhone = (phone) => {
  const re = /^[0-9]{10}$/;
  return re.test(phone);
};

const validateBloodType = (type) => {
  const validTypes = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];
  return validTypes.includes(type);
};

const validatePassword = (password) => {
  return password.length >= 6;
};

const validateUserInput = (data) => {
  const errors = {};
  
  if (!data.fullName || data.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters';
  }
  
  if (!data.email || !validateEmail(data.email)) {
    errors.email = 'Please provide a valid email';
  }
  
  if (!data.password || !validatePassword(data.password)) {
    errors.password = 'Password must be at least 6 characters';
  }
  
  if (!data.phone || !validatePhone(data.phone)) {
    errors.phone = 'Please provide a valid 10-digit phone number';
  }
  
  if (!data.bloodType || !validateBloodType(data.bloodType)) {
    errors.bloodType = 'Please select a valid blood type';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

module.exports = {
  validateEmail,
  validatePhone,
  validateBloodType,
  validatePassword,
  validateUserInput
};
