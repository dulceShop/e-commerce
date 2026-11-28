import demoUsers from "../data/users.json";
import { createId, delay, readStorage, writeStorage } from "./mockApi";

const REGISTERED_USERS_KEY = "elara_registered_users";

function toPublicUser(user) {
  const { password, ...publicUser } = user;
  return publicUser;
}

function getAllUsers() {
  return [...demoUsers, ...readStorage(REGISTERED_USERS_KEY, [])];
}

export async function loginRequest({ email, password }) {
  const normalizedEmail = email.trim().toLocaleLowerCase("fr");

  const user = getAllUsers().find(
    (candidate) =>
      candidate.email.toLocaleLowerCase("fr") === normalizedEmail &&
      candidate.password === password,
  );

  if (!user) {
    await delay(null);
    throw new Error("Adresse e-mail ou mot de passe incorrect.");
  }

  if (user.status === "suspended") {
    await delay(null);
    throw new Error("Ce compte est actuellement suspendu.");
  }

  return delay(toPublicUser(user));
}

export async function registerRequest(formData) {
  const users = getAllUsers();
  const normalizedEmail = formData.email.trim().toLocaleLowerCase("fr");

  if (users.some((user) => user.email.toLocaleLowerCase("fr") === normalizedEmail)) {
    await delay(null);
    throw new Error("Un compte existe déjà avec cette adresse e-mail.");
  }

  const role = formData.role === "vendeur" ? "vendeur" : "client";

  const newUser = {
    id: createId("user"),
    firstName: formData.firstName.trim(),
    lastName: formData.lastName.trim(),
    email: normalizedEmail,
    password: formData.password,
    phone: formData.phone.trim(),
    role,
    civilite: formData.civilite,
    shopName: role === "vendeur" ? formData.shopName.trim() : "",
    city: role === "vendeur" ? formData.city.trim() : "",
    shopDescription: role === "vendeur" ? formData.shopDescription.trim() : "",
    status: role === "vendeur" ? "pending" : "active",
  };

  const registeredUsers = readStorage(REGISTERED_USERS_KEY, []);
  writeStorage(REGISTERED_USERS_KEY, [...registeredUsers, newUser]);

  return delay(toPublicUser(newUser));
}

export async function requestPasswordReset(email) {
  await delay(null);

  if (!email.trim()) {
    throw new Error("Veuillez renseigner votre adresse e-mail.");
  }

  return {
    message: "Si un compte correspond à cette adresse, un e-mail de réinitialisation sera envoyé.",
  };
}