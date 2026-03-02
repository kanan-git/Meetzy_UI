import React, { useState, useEffect } from "react";

import Cookies from 'js-cookie';
import { jwtDecode } from "jwt-decode";

import { MEETZY_RESTAPI_ASPNET_ENDPOINTS } from "../../../constants/backend_endpoints";

import "../../../assets/styles/global.css";
import "../../../assets/styles/common.css";
import "./styles.css";


function Login() {
    const [selection, setSelection] = useState("login");
    const [modalTerms, setModalTerms] = useState("none");
    const [modalPolicy, setModalPolicy] = useState("none");
    
    async function handleLogin(username=null, password=null) {
        // localStorage.setItem('called?', JSON.stringify(true))

        // FETCH PARAMETERS
        const URL = MEETZY_RESTAPI_ASPNET_ENDPOINTS.Authentication.login;
        // const URL = "http://localhost:5001/api/Auth/Login";
        const METHOD = "POST";
        const HEADERS = {"Content-Type": "application/json"};
        let data = null;

        if(username && password) {
            // CREATE PAYLOAD
            data = {
                "userName": username,
                "password": password
            };
        } else {
            // GET INPUT VALUES
            const inputUsername = document.querySelector("#in_username")?.value;
            const inputPassword = document.querySelector("#in_password")?.value;
            
            // CREATE PAYLOAD
            data = {
                "userName": inputUsername,
                "password": inputPassword
            };
        };

        // localStorage.setItem('test', JSON.stringify(data))
        
        // if(inputUsername && inputPassword) {
            // after wrong or empty input, alert user from localstorage getItem inside JOSN.parse

            // REQUEST TO LOGIN ENDPOINT
            const request = await fetch(URL, {
                method: METHOD,
                headers: HEADERS,
                body: JSON.stringify(data)
            });
            const response = await request.json();
    
            // PUT TOKEN INTO COOKIES AS JWT
            Cookies.set("jwt", response.token, {
                expires: 15,
                secure: true,
                sameSite: "strict"
            });

            if(username && password) {
                return response.token;
            } else {
                // RELOAD THE PAGE
                // alert user with modal about successfully authenticated
                window.location.reload();
            };
        // };
    };

    async function handleRegister() {
        // FETCH PARAMETERS
        const METHOD = "POST";
        const URL1 = MEETZY_RESTAPI_ASPNET_ENDPOINTS.Authentication.register;
        const HEADERS1 = {
            "Content-Type": "application/json"
        };

        // GET INPUT VALUES
        let inputFirstname = document.querySelector("#up_firstname")?.value;
        let inputLastname = document.querySelector("#up_lastname")?.value;
        let inputUsername = document.querySelector("#up_username")?.value;
        let inputEmail = document.querySelector("#up_email")?.value;
        let inputPassword = document.querySelector("#up_password")?.value;

        // debugger;
        
        // CREATE PAYLOAD 1 USER
        const dataUser = {
            "firstName": inputFirstname,
            "lastName": inputLastname,
            "userName": inputUsername,
            "email": inputEmail,
            "password": inputPassword
        };
        // CREATE PAYLOAD 2 PROFILE
        const dataProfile = {
            // required
            "feedPageUrl": dataUser.userName,
            "currentStatus": "offline",
            "isPrivate": false,
            "ownerId": null,

            // optional
            "bio": null,
            "addressline": null,
            "ipV4Address": null,
            "ipV6Address": null,
            "cityId": null,
            "profileImageId": null
        };

        // if(inputFirstname && inputLastname && inputEmail && inputUsername && inputPassword) {
            // CREATE USER
            try {
                const request1 = await fetch(URL1, {
                    method: METHOD,
                    headers: HEADERS1,
                    body: JSON.stringify(dataUser)
                });
                // const responseUser = await request1.json();
                // localStorage.setItem("worked_before", JSON.stringify("+"))
                let token = await handleLogin(dataUser.userName, dataUser.password);
                // console.log(token);
                // localStorage.setItem("worked_after", JSON.stringify("+"))
                const URL2 = MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.create;
                const HEADERS2 = {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                };
                let decoded = jwtDecode(token);
                let userId = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];
                dataProfile["ownerId"] = userId;
                // CREATE MAIN ONE, PROFILE
                const request2 = await fetch(URL2, {
                    method: METHOD,
                    headers: HEADERS2,
                    body: JSON.stringify(dataProfile)
                });
                // const responseProfile = await request2.json();
                window.location.reload();
                // if(!responseUser) {
                // };
            } catch(errorMessage) {
                console.log(errorMessage);
                window.location.reload();
            };
        // };
    };

    return (
        <>
            <div className="banner">
                <img src="./src/assets/logo/meetzy_logo_white.png" alt="logo" className="banner__logo" width="300px" />
            </div>
            <main className="auth">
                <div className="auth_overlay"></div>
                {
                    selection == "login" && 
                        <section className="auth__login section">
                            <div className="auth__login_form">
                                <div>
                                    <label htmlFor="in_username">Username: </label>
                                    <input type="text" name="in_username" placeholder="heisenberg3556" id="in_username" />
                                </div>
                                <div>
                                    <label htmlFor="in_password">Password: </label>
                                    <input type="password" name="in_password" placeholder="••••••••••••••••" id="in_password" />
                                </div>
                            </div>
                            <div className="auth__login_submit">
                                <button onClick={handleLogin}>sign in</button>
                            </div>
                            <div className="auth__login_links">
                                <a>forgot password</a>
                                <a onClick={() => setSelection("register")}>create an account</a>
                            </div>
                        </section>
                }
                {
                    selection == "register" && 
                        <section className="auth__register section">
                            <div className="auth__register_form">
                                <div>
                                    <label htmlFor="up_firstname">Firstname:</label>
                                    <input type="text" name="up_firstname" placeholder="John" id="up_firstname" />
                                </div>
                                <div>
                                    <label htmlFor="up_lastname">Lastname:</label>
                                    <input type="text" name="up_lastname" placeholder="Doe" id="up_lastname" />
                                </div>
                                <div>
                                    <label htmlFor="up_username">Username:</label>
                                    <input type="text" name="up_username" placeholder="johndoe2026" id="up_username" />
                                </div>
                                <div>
                                    <label htmlFor="up_email">Email:</label>
                                    <input type="email" name="up_email" placeholder="johndoe@gmail.com" id="up_email" />
                                </div>
                                <div>
                                    <label htmlFor="up_password">Password:</label>
                                    <input type="password" name="up_password" placeholder="••••••••••••••••" id="up_password" />
                                </div>
                            </div>
                            <div className="auth__register_submit">
                                <button onClick={handleRegister}>register</button>
                            </div>
                            <div className="auth__register_links">
                                <a onClick={() => setSelection("login")}>login</a>
                            </div>
                        </section>
                }
            </main>
            <footer className="footer">
                <span>copyrights 2026 © all rights reserved</span>
                <span>
                    <button onClick={() => setModalTerms("block")}>terms</button>
                    <button onClick={() => setModalPolicy("block")}>policy</button>

                    <div className="modal__terms modal" style={{display: modalTerms}}>
                        <div className="modal__overlay"></div>
                        {/* ≡ × */}
                        <div className="modal__content">
                            <button onClick={() => setModalTerms("none")}> × </button>
                            <br />
                            <h2>terms & conditions</h2>
                            <hr />
                            modal
                        </div>
                    </div>
                    <div className="modal__policy modal" style={{display: modalPolicy}}>
                        <div className="modal__overlay"></div>
                        <div className="modal__content">
                            <button onClick={() => setModalPolicy("none")}> × </button>
                            <br />
                            <h2>privacy policy</h2>
                            <hr />
                            modal
                        </div>
                    </div>
                </span>
            </footer>
        </>
    );
};

export default Login;
