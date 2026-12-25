import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resendVerificationEmail, verifyEmail } from "../services/auth.service";

function VerifyEmail() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";
    const [email, setEmail] = useState(searchParams.get("email") || "");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [verified, setVerified] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleVerify = async () => {
        setSubmitting(true);
        setError("");
        setMessage("");
        try {
            const data = await verifyEmail(token);
            setMessage(data.message);
            setVerified(true);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleResend = async (event) => {
        event.preventDefault();
        setSubmitting(true);
        setError("");
        setMessage("");
        try {
            const data = await resendVerificationEmail(email.trim());
            setMessage(data.message);
        } catch (requestError) {
            setError(requestError.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-b from-[#FFF9F6] via-[#FDF2F8] to-[#F4EDFF] px-4">
            <div className="w-full max-w-md rounded-3xl border border-[#F0E5FF] bg-white p-8 text-center shadow-[0_10px_30px_rgba(176,141,255,0.10)]">
                <div className="mb-3 text-4xl">✉️</div>
                <h1 className="font-serif text-4xl font-bold text-[#4C3D63]">
                    Verify your email
                </h1>
                <p className="mt-3 text-[#6B5A7A]">
                    Confirm your email to unlock your reading space.
                </p>

                {message && (
                    <p role="status" className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">
                        {message}
                    </p>
                )}
                {error && (
                    <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
                        {error}
                    </p>
                )}

                {verified ? (
                    <Link
                        to="/login"
                        className="mt-6 inline-block rounded-full bg-linear-to-r from-[#B08DFF] to-[#F6B6D1] px-8 py-3 font-semibold text-white"
                    >
                        Continue to login
                    </Link>
                ) : (
                    <>
                        {token && (
                            <button
                                type="button"
                                onClick={handleVerify}
                                disabled={submitting}
                                className="mt-6 w-full rounded-full bg-linear-to-r from-[#B08DFF] to-[#F6B6D1] px-8 py-3 font-semibold text-white disabled:opacity-60"
                            >
                                {submitting ? "Verifying..." : "Verify email"}
                            </button>
                        )}

                        <form className="mt-6 space-y-4" onSubmit={handleResend}>
                            <label htmlFor="verification-email" className="block text-left font-medium text-[#4C3D63]">
                                Need another link?
                            </label>
                            <input
                                id="verification-email"
                                type="email"
                                required
                                autoComplete="email"
                                value={email}
                                onChange={(event) => setEmail(event.target.value)}
                                placeholder="Email address"
                                className="w-full rounded-xl border border-[#F0E5FF] bg-[#FFF9F6] px-4 py-3 outline-none focus:border-[#B08DFF] focus:ring-2 focus:ring-[#D8C4FF]"
                            />
                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-full border border-[#D8C4FF] py-3 font-semibold text-[#6B5A7A] disabled:opacity-60"
                            >
                                {submitting ? "Sending..." : "Resend verification link"}
                            </button>
                        </form>
                    </>
                )}

                <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-[#A17BFF] hover:underline">
                    Back to login
                </Link>
            </div>
        </div>
    );
}

export default VerifyEmail;
