import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const RoleRedirect = () => {
  const {
    user,
    loading,
  } = useAuth();

  /*
  |--------------------------------------------------------------------------
  | WAIT FOR AUTH
  |--------------------------------------------------------------------------
  */

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">

        <div className="text-center">

          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-[#E7AE4F]" />

          <p className="mt-4 text-sm text-white/40">
            Preparing your portal...
          </p>

        </div>

      </div>
    );
  }

  /*
  |--------------------------------------------------------------------------
  | NOT AUTHENTICATED
  |--------------------------------------------------------------------------
  */

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
      />
    );
  }

  const role =
    user?.role?.toLowerCase();

  /*
  |--------------------------------------------------------------------------
  | ADMIN
  |--------------------------------------------------------------------------
  */

  if (
    [
      "admin",
      "manager",
      "receptionist",
    ].includes(role)
  ) {
    return (
      <Navigate
        to="/admin/dashboard"
        replace
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | MEMBER
  |--------------------------------------------------------------------------
  */

  if (role === "member") {
    return (
      <Navigate
        to="/member/dashboard"
        replace
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | TRAINER
  |--------------------------------------------------------------------------
  */

  if (role === "trainer") {
    return (
      <Navigate
        to="/trainer/dashboard"
        replace
      />
    );
  }

  /*
  |--------------------------------------------------------------------------
  | UNKNOWN ROLE
  |--------------------------------------------------------------------------
  */

  console.error(
    "UNKNOWN ROLE:",
    user?.role
  );

  return (
    <Navigate
      to="/"
      replace
    />
  );
};

export default RoleRedirect;
