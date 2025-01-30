import { Input } from "@/components/ui/input";
import { login, signup } from "./actions";
import InteractiveDiv from "./components/InteractiveDiv";

export default function LoginPage() {
  return (
    <div className="flex justify-center min-w-screen min-h-screen bg-slate-100 ">
      <div className="flex bg-white mt-20 flex-col rounded-3xl border-4 border-tpBlue h-[400px] w-[400px] items-center justify-center space-y-8">
        <h1 className="text-xl font-bold">Logg inn</h1>
        <form>
          <div className="flex flex-col space-y-4">
            <Input
              className="border-2 border-tpBlue shadow-md"
              id="email"
              name="email"
              type="email"
              placeholder="Email"
              required
            />
            <Input
              className="border-2 border-tpBlue shadow-md"
              id="password"
              name="password"
              type="password"
              placeholder="Passord"
              required
            />

            <InteractiveDiv />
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
}
