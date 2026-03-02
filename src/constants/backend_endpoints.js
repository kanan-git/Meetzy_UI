export const MEETZY_RESTAPI_ASPNET_ENDPOINTS = {
    Authentication: {
        login: "http://localhost:5001/api/Auth/Login",
        register: "http://localhost:5001/api/Auth/Register"
    },
    ActivityLog: {
        getall: "http://localhost:5001/api/ActivityLogsControllers/GetAllActivities",
        getbyid: "http://localhost:5001/api/ActivityLogsControllers/GetActivityLogById/",
        getbyaction: "http://localhost:5001/api/ActivityLogsControllers/GetActivityLogByActionName/",
        create: "http://localhost:5001/api/ActivityLogsControllers/CreateActivity",
        update: "http://localhost:5001/api/ActivityLogsControllers/UpdateActivity/",
        delete: "http://localhost:5001/api/ActivityLogsControllers/RemoveActivity/"
    },
    Chat: {
        getall: "http://localhost:5001/api/ChatsControllers/GetAllChats",
        getbyid: "http://localhost:5001/api/ChatsControllers/GetChatById/",
        create: "http://localhost:5001/api/ChatsControllers/CreateChat",
        update: "http://localhost:5001/api/ChatsControllers/UpdateChat/",
        delete: "http://localhost:5001/api/ChatsControllers/RemoveChat/"
    },
    City: {
        getall: "http://localhost:5001/api/CitiesControllers/GetAllCities",
        getbyid: "http://localhost:5001/api/CitiesControllers/GetCityById/",
        getbyname: "http://localhost:5001/api/CitiesControllers/GetCityByName/",
        create: "http://localhost:5001/api/CitiesControllers/CreateCity",
        update: "http://localhost:5001/api/CitiesControllers/UpdateCity/",
        delete: "http://localhost:5001/api/CitiesControllers/RemoveCity/"
    },
    CommentReaction: {
        getall: "http://localhost:5001/api/CommentReactionsControllers/GetAllCommentReactions",
        getbyid: "http://localhost:5001/api/CommentReactionsControllers/GetCommentReactionById/",
        getbytype: "http://localhost:5001/api/CommentReactionsControllers/GetCommentReactionByReactionType/",
        create: "http://localhost:5001/api/CommentReactionsControllers/CreateCommentReaction",
        update: "http://localhost:5001/api/CommentReactionsControllers/UpdateCommentReaction/",
        delete: "http://localhost:5001/api/CommentReactionsControllers/RemoveCommentReaction/"
    },
    Comment: {
        getall: "http://localhost:5001/api/CommentsControllers/GetAllComments",
        getbyid: "http://localhost:5001/api/CommentsControllers/GetCommentById/",
        create: "http://localhost:5001/api/CommentsControllers/CreateComment",
        update: "http://localhost:5001/api/CommentsControllers/UpdateComment/",
        delete: "http://localhost:5001/api/CommentsControllers/RemoveComment/"
    },
    Country: {
        getall: "http://localhost:5001/api/CountriesControllers/GetAllCountries",
        getbyid: "http://localhost:5001/api/CountriesControllers/GetCountryById/",
        getbyname: "http://localhost:5001/api/CountriesControllers/GetCountryByName/",
        create: "http://localhost:5001/api/CountriesControllers/CreateCountry",
        update: "http://localhost:5001/api/CountriesControllers/UpdateCountry/",
        delete: "http://localhost:5001/api/CountriesControllers/RemoveCountry/"
    },
    FriendRequest: {
        getall: "http://localhost:5001/api/FriendRequestsControllers/GetAllFriendRequests",
        getbyid: "http://localhost:5001/api/FriendRequestsControllers/GetFriendRequestById/",
        create: "http://localhost:5001/api/FriendRequestsControllers/CreateFriendRequest",
        update: "http://localhost:5001/api/FriendRequestsControllers/UpdateFriendRequest/",
        delete: "http://localhost:5001/api/FriendRequestsControllers/RemoveFriendRequest/"
    },
    FriendsList: {
        getall: "http://localhost:5001/api/FriendsListsControllers/GetAllFriendsLists",
        getbyid: "http://localhost:5001/api/FriendsListsControllers/GetFriendsListById/",
        create: "http://localhost:5001/api/FriendsListsControllers/CreateFriendsList",
        update: "http://localhost:5001/api/FriendsListsControllers/UpdateFriendsList/",
        delete: "http://localhost:5001/api/FriendsListsControllers/RemoveFriendsList/"
    },
    Hashtag: {
        getall: "http://localhost:5001/api/HashtagsControllers/GetAllHashtags",
        getbyid: "http://localhost:5001/api/HashtagsControllers/GetHashtagById/",
        create: "http://localhost:5001/api/HashtagsControllers/CreateHashtag",
        update: "http://localhost:5001/api/HashtagsControllers/UpdateHashtag/",
        delete: "http://localhost:5001/api/HashtagsControllers/RemoveHashtag/"
    },
    MediaFile: {
        getall: "http://localhost:5001/api/MediaFilesControllers/GetAllMediaFiles",
        getbyid: "http://localhost:5001/api/MediaFilesControllers/GetMediaFileById/",
        getbyfilename: "http://localhost:5001/api/MediaFilesControllers/GetMediaFileByFileName/",
        create: "http://localhost:5001/api/MediaFilesControllers/CreateMediaFile",
        update: "http://localhost:5001/api/MediaFilesControllers/UpdateMediaFile/",
        delete: "http://localhost:5001/api/MediaFilesControllers/RemoveMediaFile/"
    },
    Message: {
        getall: "http://localhost:5001/api/MessagesControllers/GetAllMessages",
        getbyid: "http://localhost:5001/api/MessagesControllers/GetMessageById/",
        create: "http://localhost:5001/api/MessagesControllers/CreateMessage",
        update: "http://localhost:5001/api/MessagesControllers/UpdateMessage/",
        delete: "http://localhost:5001/api/MessagesControllers/RemoveMessage/"
    },
    Notification: {
        getall: "http://localhost:5001/api/NotificationsControllers/GetAllNotifications",
        getbyid: "http://localhost:5001/api/NotificationsControllers/GetNotificationById/",
        create: "http://localhost:5001/api/NotificationsControllers/CreateNotification",
        update: "http://localhost:5001/api/NotificationsControllers/UpdateNotification/",
        delete: "http://localhost:5001/api/NotificationsControllers/RemoveNotification/"
    },
    PostReaction: {
        getall: "http://localhost:5001/api/PostReactionsControllers/GetAllPostReactions",
        getbyid: "http://localhost:5001/api/PostReactionsControllers/GetPostReactionById/",
        getbytype: "http://localhost:5001/api/PostReactionsControllers/GetPostReactionByReactionType/",
        create: "http://localhost:5001/api/PostReactionsControllers/CreatePostReaction",
        update: "http://localhost:5001/api/PostReactionsControllers/UpdatePostReaction/",
        delete: "http://localhost:5001/api/PostReactionsControllers/RemovePostReaction/"
    },
    Post: {
        getall: "http://localhost:5001/api/PostsControllers/GetAllPosts",
        getallwithpagination: "http://localhost:5001/api/PostsControllers/GetAllPostsPaginated",
        getbyid: "http://localhost:5001/api/PostsControllers/GetPostById/",
        create: "http://localhost:5001/api/PostsControllers/CreatePost",
        update: "http://localhost:5001/api/PostsControllers/UpdatePost/",
        delete: "http://localhost:5001/api/PostsControllers/RemovePost/"
    },
    Profile: {
        getall: "http://localhost:5001/api/ProfilesControllers/GetAllProfiles",
        getbyid: "http://localhost:5001/api/ProfilesControllers/GetProfileById/",
        create: "http://localhost:5001/api/ProfilesControllers/CreateProfile",
        update: "http://localhost:5001/api/ProfilesControllers/UpdateProfile/",
        delete: "http://localhost:5001/api/ProfilesControllers/RemoveProfile/",
        changeavatar: "http://localhost:5001/api/ProfilesControllers/UploadProfileImage"
    }
};
