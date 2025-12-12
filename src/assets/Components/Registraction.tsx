import {
    signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider,
    createUserWithEmailAndPassword,
} from "firebase/auth";
import { app } from "../../firebase.tsx";
import React, { useState } from "react";
import { getAuth } from "firebase/auth";
import './Registraction.css';
import { useNavigate } from 'react-router-dom';

export const Registraction = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const googleProvider = new GoogleAuthProvider();
    const auth = getAuth(app);




    const HandleSignUp = async (e: React.MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        try {
            await createUserWithEmailAndPassword(auth, email, password);
            navigate('/dashboard');
            console.log('user created');
        } catch (error) {
            console.log(error);
        }
    };


    const HandleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        try {
            await signInWithEmailAndPassword(auth, email, password);
            navigate('/dashboard');
            console.log('logged in');
        } catch (error) {
            console.log(error);
        }
    };

    const HandleGoogleLogin = async () => {
        try {
            await signInWithPopup(auth, googleProvider);
            navigate('/dashboard');
            console.log('logged in with google');
        } catch (error) {
            console.log(error);
        }
    };

    return (
        <div className="auth-page-container">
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
                <button onClick={() => HandleGoogleLogin()} className="googlesignup-button "
                >Sign in with Google</button>
            </div>
        </div>
    );
};
