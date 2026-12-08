function publicAccount(user) {
  return {
    _id: user.id,
    nom: user.nom,
    prenom: user.prenom,
    cin: user.cin,
    identifiant: user.identifiant,
    email: user.email,
    role: user.role,
    isBanned: user.isBanned,
    isVerified: user.isVerified,
  };
}

module.exports = publicAccount;
