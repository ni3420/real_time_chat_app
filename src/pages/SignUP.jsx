import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import authService from "../Appwrite/auth";
import toast, { Toaster } from "react-hot-toast";
import { UserPlus, Mail, Lock, User } from "lucide-react";
import { signupSchema } from "../Zod/signupschems";
import { useDispatch } from "react-redux";
import {Login as SignIn} from "../redux-store/authslice"

const SignUP = () => {
    const navigate = useNavigate();
    const dispatch=useDispatch()
    const [loading, setLoading] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        setIsVisible(true);
    }, []);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(signupSchema),
    });

    const create = async (data) => {
        setLoading(true);
        const toastId = toast.loading("Creating your account...");
        try {
            const userData = await authService.createAccount(data);
            if (userData) {
                toast.success("Account created successfully!", { id: toastId });
                dispatch(SignIn({userData:userData}))
                navigate("/window");
            
            }
            return userData
        } catch (err) {
            toast.error(err.message || "Signup failed", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-white md:bg-slate-50">
            <Toaster position="top-center" reverseOrder={false} />

            {/* LEFT SIDE: Hidden on mobile, flex on large screens */}
            <div className="hidden lg:flex w-1/2 bg-blue-600 items-center justify-center p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-black/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

                <div className="max-w-lg z-10">
                    <h1 className={`text-5xl font-extrabold mb-6 transition-all duration-1000 transform ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
                        Connect with the world on <span className="text-blue-200">Connect</span>.
                    </h1>
                    <p className={`text-xl text-blue-100 leading-relaxed transition-opacity duration-[1500ms] delay-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                        Experience a new way of messaging. Fast, secure, and designed for your privacy. Join our community today.
                    </p>
                </div>
            </div>

            {/* RIGHT SIDE: Full width on mobile, half on large screens */}
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-4 sm:p-8 md:p-12">
                
                {/* Mobile-only branding header */}
                <div className="lg:hidden text-center mb-8">
                     <h1 className="text-3xl font-bold text-blue-600">Connect</h1>
                     <p className="text-gray-500 text-sm">Join our global community</p>
                </div>

                <div className={`w-full max-w-md bg-white p-2 md:p-8 md:rounded-2xl md:shadow-xl transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                    <div className="text-center mb-8 md:mb-10">
                        <div className="inline-flex items-center justify-center w-14 h-14 md:w-16 md:h-16 bg-blue-100 text-blue-600 rounded-2xl mb-4">
                            <UserPlus size={28} className="md:hidden" />
                            <UserPlus size={32} className="hidden md:block" />
                        </div>
                        <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Get Started</h2>
                        <p className="text-gray-500 mt-2 text-sm md:text-base">Create your free account to start chatting</p>
                    </div>

                    <form onSubmit={handleSubmit(create)} className="space-y-4 md:space-y-5">
                        {/* Name Input */}
                        <div>
                            <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                    <User size={18} />
                                </span>
                                <input
                                    type="text"
                                    placeholder="e.g. john doe"
                                    className={`w-full pl-10 pr-4 py-3 bg-gray-50 md:bg-white border rounded-xl outline-none transition-all text-sm md:text-base ${
                                        errors.name ? 'border-red-500' : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                                    }`}
                                    {...register("name")}
                                />
                            </div>
                            {errors.name && <p className="mt-1 text-[10px] md:text-xs text-red-500">{errors.name.message}</p>}
                        </div>

                        {/* Email Input */}
                        <div>
                            <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                    <Mail size={18} />
                                </span>
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    className={`w-full pl-10 pr-4 py-3 bg-gray-50 md:bg-white border rounded-xl outline-none transition-all text-sm md:text-base ${
                                        errors.email ? 'border-red-500' : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                                    }`}
                                    {...register("email")}
                                />
                            </div>
                            {errors.email && <p className="mt-1 text-[10px] md:text-xs text-red-500">{errors.email.message}</p>}
                        </div>

                        {/* Password Input */}
                        <div>
                            <label className="block text-xs md:text-sm font-semibold text-gray-700 mb-1">Password</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                    <Lock size={18} />
                                </span>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className={`w-full pl-10 pr-4 py-3 bg-gray-50 md:bg-white border rounded-xl outline-none transition-all text-sm md:text-base ${
                                        errors.password ? 'border-red-500' : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                                    }`}
                                    {...register("password")}
                                />
                            </div>
                            {errors.password && <p className="mt-1 text-[10px] md:text-xs text-red-500">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all transform active:scale-[0.98] disabled:opacity-70 mt-2 text-sm md:text-base"
                        >
                            {loading ? "Creating Account..." : "Create Account"}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-600 text-sm font-medium">
                        Already have an account?&nbsp;
                        <Link to="/login" className="text-blue-600 hover:text-blue-800 transition-colors font-bold">Sign in</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignUP;