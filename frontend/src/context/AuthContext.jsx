import { createContext, useContext, useState } from "react";
import api from "../utils/api";

const AuthContext = createContext();

export function AuthProvider({children}) {
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        const email = localStorage.getItem('email');
        return token ? {token, role, email} : null;
    });

    // const login = async(email, password, role) => {
    //     const params = new URLSearchParams();
    //     params.append('username', email);
    //     params.append('password', password);

    // const res = await api.post("/auth/login", params, {
    //     headers: { 'Content-Type': 'application/x-www-form-urlencoded'},
    // });

    // const token = res.data.access_token;
    // localStorage.setItem('token', token);
    // localStorage.setItem('role', role);
    // localStorage.setItem('email', email);

    // setUser({token, role, email});
    // return role;
    // };

        const login = async (emailOrData, password, role) => {
        const userEmail = typeof emailOrData === 'object' ? emailOrData.email : emailOrData;
        const userPassword = typeof emailOrData === 'object' ? emailOrData.password : password;
        const userRole = typeof emailOrData === 'object' ? emailOrData.role : role;

        const params = new URLSearchParams();
        params.append('username', userEmail.trim());
        params.append('password', userPassword);

        const res = await api.post("/auth/login", params.toString(), {
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        });

        const token = res.data.access_token;
        localStorage.setItem('token', token);
        localStorage.setItem('role', userRole);
        localStorage.setItem('email', userEmail);

        setUser({ token, role: userRole, email: userEmail });
        return userRole;
    };


    const signup = async (nameOrData, email, password, role) => {
    const payload =
      typeof nameOrData === 'object'
        ? nameOrData
        : { name: nameOrData, email, password, role };

    await api.post('/auth/signup', payload);
  };

    const logout = () => {
        localStorage.clear();
        setUser(null);
    };

    return (
    <AuthContext.Provider value={{user, login,signup,logout}}>
       {children}
    </AuthContext.Provider>
    )}

export const useAuth = () => useContext(AuthContext);






