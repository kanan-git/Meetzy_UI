import { Link } from "react-router-dom";

function E404NotFound()
{
    return (
        <section>
            <h1>Page Not Found!</h1>
            <hr />
            <div>
                <img src="./src/assets/images/contact/support_team.jpeg" alt="image" width={window.innerWidth} />
            </div>
            <hr />
            <Link to="/">
                <button> Go Back To Home Page </button>
            </Link>
        </section>
    );
};

export default E404NotFound;
