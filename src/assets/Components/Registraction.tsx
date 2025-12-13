import {
    signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider,
    createUserWithEmailAndPassword,
} from "firebase/auth";
import { app } from "../../firebase.tsx";
import React, { useState } from "react";
import { getAuth } from "firebase/auth";
import './Registraction.css';
import { useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';

export const Registraction = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
    const navigate = useNavigate();

    const googleProvider = new GoogleAuthProvider();
    const auth = getAuth(app);

    const showNotification = (message: string, type: 'success' | 'error') => {
        setNotification({ message, type });
        setTimeout(() => {
            setNotification(null);
        }, 3000);
    };




    const HandleSignUp = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            showNotification('Account created successfully!', 'success');
            setTimeout(() => {
                navigate('/dashboard');
            }, 1000);
        } catch (error: any) {
            const errorMessage = error.code === 'auth/email-already-in-use' 
                ? 'Email already in use. Please login instead.' 
                : error.code === 'auth/weak-password'
                ? 'Password should be at least 6 characters.'
                : 'Error creating account. Please try again.';
            showNotification(errorMessage, 'error');
        }
    };


    const HandleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            await signInWithEmailAndPassword(auth, email, password);
            showNotification('Login successful! Welcome back!', 'success');
            setTimeout(() => {
                navigate('/dashboard');
            }, 1000);
        } catch (error: any) {
            const errorMessage = error.code === 'auth/invalid-email'
                ? 'Invalid email address.'
                : error.code === 'auth/user-not-found'
                ? 'No account found with this email.'
                : error.code === 'auth/wrong-password'
                ? 'Incorrect password. Please try again.'
                : error.code === 'auth/invalid-credential'
                ? 'Invalid email or password. Please try again.'
                : 'Login failed. Please check your credentials.';
            showNotification(errorMessage, 'error');
        }
    };

    const HandleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            showNotification('Login successful with Google!', 'success');
            setTimeout(() => {
                navigate('/dashboard');
            }, 1000);
        } catch (error: any) {
            if (error.code !== 'auth/popup-closed-by-user') {
                showNotification('Google login failed. Please try again.', 'error');
            }
        }
    };

    return (
        <div className="auth-page-container">
            {notification && (
                <div className={`auth-notification ${notification.type}`}>
                    <span className="notification-message">{notification.message}</span>
                    <button 
                        className="notification-close" 
                        onClick={() => setNotification(null)}
                    >
                        ×
                    </button>
                </div>
            )}
            <div className="auth-container">

                <h2 className="auth-title">Login</h2>
                <div className="form-group">
                    <form onSubmit={(e) => HandleLogin(e)}>
                        <input
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            required
                            onChange={(e) => setEmail(e.target.value)}
                            className="auth-input" />

                        <input
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            required
                            onChange={(e) => setPassword(e.target.value)}
                            className="auth-input" />

                        <button type="submit" className="auth-button">Log In</button>
                    </form>
                </div>

                <button onClick={(e) => HandleSignUp(e)} className="signup-button">Sign Up</button>
                <button onClick={() => HandleGoogleLogin()} className="googlesignup-button">
                    <FaGoogle className="google-icon" />
                    Sign in with Google
                </button>
            </div>
        </div>
    );
};
