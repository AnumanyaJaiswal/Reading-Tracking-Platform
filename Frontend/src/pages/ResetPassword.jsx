import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { resetPassword } from "../services/auth.service";

function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [reset, setReset] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setMessage("");

        if (!token) {
            setError("This password reset link is invalid or incomplete.");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setSubmitting(true);
        try {
            const data = await resetPassword(token, password);
            setMessage(data.message);
            setReset(true);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-[#FFF9F6] via-[#FDF2F8] to-[#F4EDFF] px-4">
            <div className="w-full max-w-md rounded-3xl border border-[#F0E5FF] bg-white p-8 shadow-[0_10px_30px_rgba(176,141,255,0.10)]">
                <div className="mb-3 text-center text-4xl">🔐</div>
                <h1 className="text-center font-serif text-4xl font-bold text-[#4C3D63]">
                    Reset password
                </h1>
                <p className="mt-3 text-center text-[#6B5A7A]">
                    Choose a new password for your account.
                </p>

                {message && <p role="status" className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}
                {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

                {!reset && (
                    <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="password" className="mb-2 block font-medium text-[#4C3D63]">
                                New password
                            </label>
                            <div className="relative">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    className="w-full rounded-xl border border-[#F0E5FF] bg-[#FFF9F6] px-4 py-3 pr-12 outline-none focus:border-[#B08DFF] focus:ring-2 focus:ring-[#D8C4FF]"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((visible) => !visible)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    aria-pressed={showPassword}
                                    className="absolute inset-y-0 right-3 flex items-center text-[#6B5A7A] hover:text-[#A17BFF]"
                                >
                                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        <div>
                            <label htmlFor="confirm-password" className="mb-2 block font-medium text-[#4C3D63]">
                                Confirm new password
                            </label>
                            <div className="relative">
                                <input
                                    id="confirm-password"
                                    type={showConfirmPassword ? "text" : "password"}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    className="w-full rounded-xl border border-[#F0E5FF] bg-[#FFF9F6] px-4 py-3 pr-12 outline-none focus:border-[#B08DFF] focus:ring-2 focus:ring-[#D8C4FF]"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword((visible) => !visible)}
                                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                                    aria-pressed={showConfirmPassword}
                                    className="absolute inset-y-0 right-3 flex items-center text-[#6B5A7A] hover:text-[#A17BFF]"
                                >
                                    {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                                </button>
                            </div>
                        </div>
                        <button
                            type="submit"
                            disabled={submitting}
                            className="w-full rounded-full bg-linear-to-r from-[#F6B6D1] to-[#E7C66D] py-3 font-semibold text-white disabled:opacity-60"
                        >
                            {submitting ? "Updating..." : "Update password"}
                        </button>
                    </form>
                )}

                <div className="mt-6 text-center">
                    <Link to="/login" className="font-semibold text-[#A17BFF] hover:underline">
                        {reset ? "Continue to login" : "Back to login"}
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default ResetPassword;
