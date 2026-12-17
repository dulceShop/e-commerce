import { ApiError, apiRequest, clearToken, setToken } from "./http";
import { getMySellerRequest } from "./sellerProfileApi";

// Rôles du backend (Spring) -> rôles utilisés par l'interface.
const ROLE_MAP = { CUSTOMER: "client", SELLER: "vendeur", ADMIN: "admin" };

export function toFrontendUser(profile) {
  return {
    id: profile.id,
    firstName: profile.firstName,
    lastName: profile.lastName,
    email: profile.email,
    phone: profile.phone ?? "",
    role: ROLE_MAP[profile.role] ?? "client",
    status: "active",
  };
}

function firstFieldError(error) {
  const messages = Object.values(error.fieldErrors ?? {});
  return messages.length > 0 ? messages[0] : null;
}

// Un compte client peut avoir une demande de boutique en attente de validation.
async function withSellerRequest(user) {
  if (user.role !== "client") {
    return user;
  }

  try {
    const request = await getMySellerRequest();

    if (!request) {
      return user;
    }

    return {
      ...user,
      sellerStatus: request.approved ? "approved" : "pending",
      shopName: request.shopName,
    };
  } catch {
    return user;
  }
}

export async function loginRequest({ email, password }) {
  try {
    const auth = await apiRequest("/api/auth/login", {
      method: "POST",
      auth: false,
      body: { email: email.trim().toLowerCase(), password },
    });

    setToken(auth.token);
    return await withSellerRequest(toFrontendUser(await apiRequest("/api/me")));
  } catch (error) {
    clearToken();

    if (error instanceof ApiError && error.status === 401) {
      throw new Error("Adresse e-mail ou mot de passe incorrect.");
    }

    throw error;
  }
}

// Recharge le rôle et la demande de boutique depuis le backend (session existante).
export async function refreshCurrentUser() {
  return withSellerRequest(toFrontendUser(await apiRequest("/api/me")));
}

export async function registerRequest(formData) {
  try {
    await apiRequest("/api/auth/register", {
      method: "POST",
      auth: false,
      body: {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        phone: formData.phone.trim(),
      },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) {
      throw new Error("Un compte existe déjà avec cette adresse e-mail.");
    }

    if (error instanceof ApiError && error.status === 400) {
      throw new Error(firstFieldError(error) ?? "Informations invalides.");
    }

    throw error;
  }

  const user = await loginRequest({
    email: formData.email,
    password: formData.password,
  });

  if (formData.role !== "vendeur") {
    return user;
  }

  // Un vendeur s'inscrit comme client, puis demande l'ouverture de sa boutique.
  // Un administrateur doit l'approuver avant qu'il devienne vendeur.
  try {
    await apiRequest("/api/seller-profiles", {
      method: "POST",
      body: {
        shopName: formData.shopName.trim(),
        shopDescription: formData.shopDescription.trim(),
      },
    });
  } catch {
    clearToken();
    throw new Error(
      "Votre compte est créé, mais la demande de boutique a échoué. Connectez-vous puis réessayez.",
    );
  }

  return {
    ...user,
    status: "pending",
    sellerStatus: "pending",
    shopName: formData.shopName.trim(),
  };
}

export async function updateProfileRequest({ firstName, lastName, phone }) {
  const profile = await apiRequest("/api/me", {
    method: "PUT",
    body: { firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim() },
  });

  return toFrontendUser(profile);
}

export async function changePasswordRequest({ currentPassword, newPassword }) {
  try {
    await apiRequest("/api/me/password", {
      method: "PUT",
      body: { currentPassword, newPassword },
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 400 && !error.fieldErrors) {
      throw new Error("Le mot de passe actuel est incorrect.");
    }

    throw error;
  }
}

export async function requestPasswordReset(email) {
  if (!email.trim()) {
    throw new Error("Veuillez renseigner votre adresse e-mail.");
  }

  return apiRequest("/api/auth/forgot-password", {
    method: "POST",
    auth: false,
    body: { email: email.trim().toLowerCase() },
  });
}

export async function resetPasswordRequest({ token, newPassword }) {
  return apiRequest("/api/auth/reset-password", {
    method: "POST",
    auth: false,
    body: { token, newPassword },
  });
}
