import Cookies from 'js-cookie';
import { jwtDecode } from "jwt-decode";

export default function verifyToken() {

    try {
        let token = Cookies.get("jwt");
        let decoded = jwtDecode(token);

        const exp = decoded.exp;
        const id = decoded["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"];

        const currentTime = Date.now() / 1000;

        if ( exp <= currentTime ) {
            Cookies.remove("jwt");
            return false;
        } else {
            let data = {
                userId: id,
                token: token
            };
            return data;
        }
    } catch (error) {
        return null;
    };

};
