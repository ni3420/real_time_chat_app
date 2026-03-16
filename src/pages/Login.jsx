import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, Link } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import authService from "../Appwrite/auth";
import toast, { Toaster } from "react-hot-toast";
import { LogIn, Mail, Lock } from "lucide-react";
import {loginSchema} from "../Zod/loginschema"
import {Login as SignIn ,Logout} from "../redux-store/authslice"
import { useDispatch } from "react-redux";


const Login = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [isVisible, setIsVisible] = useState(false);

    const dispatch=useDispatch()
    useEffect(() => {
        setIsVisible(true);
    }, []);
    

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(loginSchema),
    });

    const onSubmit = async (data) => {
        setLoading(true);
        const toastId = toast.loading("Signing you in...");

        try {
            const session = await authService.login(data);
                if(session)
                {
                    const current=await authService.getCurrentUser()
                    dispatch(SignIn(current))
                    navigate("/window")
                    
                }

        } catch (err) {
            toast.error(err.message || "Login failed", { id: toastId });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-50 overflow-hidden">
            <Toaster position="top-center" reverseOrder={false} />

            {/* LEFT SIDE: Matching SignUP design */}
            <div className="hidden lg:flex w-1/2 bg-blue-600 items-center justify-center p-12 text-white relative overflow-hidden">
                <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
                <div className="absolute bottom-0 right-0 w-96 h-96 bg-black/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

                <div className="max-w-lg z-10 text-center lg:text-left">
                    <h1 className={`text-5xl font-extrabold mb-6 transition-all duration-1000 transform ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-10 opacity-0'}`}>
                        Welcome back to <span className="text-blue-200">Connect</span>.
                    </h1>
                    <p className={`text-xl text-blue-100 leading-relaxed transition-opacity duration-[1500ms] delay-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                        Log in to pick up right where you left off. Stay connected with your circle, anytime, anywhere.
                    </p>
                </div>
            </div>

            {/* RIGHT SIDE: Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
                <div className={`w-full max-w-md transition-all duration-700 ${isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl mb-4">
                            <LogIn size={32} />
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900">Sign In</h2>
                        <p className="text-gray-500 mt-2">Enter your credentials to access your account</p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                    <Mail size={18} />
                                </span>
                                <input
                                    type="email"
                                    placeholder="name@example.com"
                                    className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl outline-none transition-all ${
                                        errors.email ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                                    }`}
                                    {...register("email")}
                                />
                            </div>
                            {errors.email && <p className="mt-1 text-xs text-red-500 font-medium">{errors.email.message}</p>}
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1">
                                <label className="block text-sm font-semibold text-gray-700">Password</label>
                            
                            </div>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                                    <Lock size={18} />
                                </span>
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    className={`w-full pl-10 pr-4 py-3 bg-white border rounded-xl outline-none transition-all ${
                                        errors.password ? 'border-red-500 focus:ring-red-100' : 'border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100'
                                    }`}
                                    {...register("password")}
                                />
                            </div>
                            {errors.password && <p className="mt-1 text-xs text-red-500 font-medium">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-200 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                        >
                            {loading ? "Authenticating..." : "Sign In"}
                        </button>
                    </form>

                    <p className="mt-8 text-center text-gray-600 text-sm font-medium">
                        Don&apos;t have an account?&nbsp;
                        <Link to="/" className="text-blue-600 hover:text-blue-800 transition-colors font-bold">Create Account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;