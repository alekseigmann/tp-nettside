"use client";

import { login, signup } from "@/app/(user)/login/actions";
import { Input } from "./ui/input";

const Login = () => {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-100/70 z-50">
      <div className="flex bg-slate-200 flex-col rounded-lg border-4 border-tpBlue h-72 w-1/2 items-center justify-center space-y-8">
        <h1 className="text-xl font-bold">Login</h1>
        <form>
          <div className="flex flex-col space-y-4">
            <Input
              className="border-2"
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              required
            />
            <Input
              className="border-2"
              id="password"
              name="password"
              type="password"
              placeholder="Passord"
              required
            />

            <div className="flex flex-row space-x-4">
              <button
                className="bg-tpBlue text-white px-8 py-2 border-2 rounded-md"
                formAction={login}
              >
                Log in
              </button>
              <button
                className="bg-tpBlue text-white px-8 py-2 border-2 rounded-md"
                formAction={signup}
              >
                Sign up
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
