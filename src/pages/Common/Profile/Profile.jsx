function Profile()
{
    // http://localhost:5173/profile?feed=anothertest1
    const url = new URL(window.location);
    const queryParameters = url.searchParams;
    if(queryParameters) {
        if(queryParameters.get("feed") == true) { // exist or not
            console.log(queryParameters.get("feed"));
        } else {
            // navigate to page 404
        };
    };
    
    return (
        <div>
            profile page
        </div>
    );
}

export default Profile;
