import { useState } from "react";
import { Link } from "react-router-dom";
import { requestPasswordReset } from "../services/auth.service";

function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setMessage("");
        try {
            const data = await requestPasswordReset(email.trim());
            setMessage(data.message);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-[#FFF9F6] via-[#FDF2F8] to-[#F4EDFF] px-4">
            <div className="w-full max-w-md rounded-3xl border border-[#F0E5FF] bg-white p-8 shadow-[0_10px_30px_rgba(176,141,255,0.10)]">
                <div className="mb-3 text-center text-4xl">🔑</div>
                <h1 className="text-center font-serif text-4xl font-bold text-[#4C3D63]">
                    Forgot password?
                </h1>
                <p className="mt-3 text-center text-[#6B5A7A]">
                    Enter your account email and we’ll send a reset link if it exists.
                </p>

                <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="email" className="mb-2 block font-medium text-[#4C3D63]">
                            Email
                        </label>
                        <input
                            id="email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className="w-full rounded-xl border border-[#F0E5FF] bg-[#FFF9F6] px-4 py-3 outline-none focus:border-[#B08DFF] focus:ring-2 focus:ring-[#D8C4FF]"
                        />
                    </div>

                    {message && <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{message}</p>}
                    {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{error}</p>}

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-full bg-linear-to-r from-[#F6B6D1] to-[#E7C66D] py-3 font-semibold text-white disabled:opacity-60"
                    >
                        {submitting ? "Sending..." : "Send reset link"}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <Link to="/login" className="font-semibold text-[#A17BFF] hover:underline">
                        Back to login
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default ForgotPassword;
