const readblePasswordResetError = (error: any) => {
  if (error.code === "same_password") {
    return "Nytt passord kan ikke være det samme som gammelt passord";
  }
  if (error.code === "weak_password") {
    return "Passordet må være minst 6 tegn langt";
  }
  return error.message;
};

export { readblePasswordResetError };
