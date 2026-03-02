import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import verifyToken from "../../../utilities/verify_token.js";
import {MEETZY_RESTAPI_ASPNET_ENDPOINTS} from "../../../constants/backend_endpoints.js";
import Cookie from "js-cookie";
import { jwtDecode } from "jwt-decode";
import 'bootstrap-icons/font/bootstrap-icons.css';
import "../../../assets/styles/common.css";
import "../../../assets/styles/global.css";
import "./styles.css";


function Home() {
    const [token, setToken] = useState(null);
    const [activeUserGuid, setActiveUserGuid] = useState(null);
    const [currentInfo, setCurrentInfo] = useState(null);
    const [friendsCount, setFriendsCount] = useState(0);
    const [friendsData, setFriendsData] = useState([]);
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [searchDropdownVisibility, setSearchDropdownVisibility] = useState(false);
    const [postModal, setPostModal] = useState(false);
    const [commentsModal, setCommentsModal] = useState(false);
    const [navbarMenu, setNavbarMenu] = useState(false);
    const [friendsMenu, setFriendsMenu] = useState(false);
    const [maxWidth, setMaxWidth] = useState(window.innerWidth);
    const [notifyModal, setNotifyModal] = useState(false);
    const [chatboxModal, setChatboxModal] = useState({status: "close", chatcardId: null, friendId: null, friendUsername: null});
    const [unreadNotCount, setUnreadNotCount] = useState(0);
    const [homeFeed, setHomeFeed] = useState([]);
    const [commentData, setCommentData] = useState([]);
    const [commentsOfPost, setCommentsOfPost] = useState(null);
    const [defaultProfileImage, setDefaultProfileImage] = useState("./src/assets/default/1772350099193-019ca84c-1c14-7a88-9db6-24582a8ddf8c.jpeg")
    const [directMessages, setDirectMessages] = useState([]);
    const [searchResult, setSearchResult] = useState([]);
    const [notificationPool, setNotificationPool] = useState([]);
    
    
    // debugger;
    
    
    async function activeUserInfo() {
        if(activeUserGuid) {
            const url = MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.getall;
            const request = await fetch(
                url,
                {
                    method: "GET",
                    headers : {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );
            const allExistProfiles = await request.json();

            function extractNames(fullname) {
                fullname = fullname.trim();
                let FirstName, LastName, MarkedIndex;

                for(let i=1; i<fullname.length; i++) {
                    if(fullname[i] == fullname[i].toUpperCase()) {
                        MarkedIndex = i;
                        break;
                    };
                };

                FirstName = fullname.slice(0, MarkedIndex);
                LastName = fullname.slice(MarkedIndex, fullname.length);

                return {
                    FirstName: FirstName,
                    LastName: LastName
                };
            };

            let jwtToken = Cookie.get("jwt");
            let decoded = jwtDecode(jwtToken);
            let info = {
                firstname: extractNames(decoded["FullName"]).FirstName,
                lastname: extractNames(decoded["FullName"]).LastName,
                role: decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"],
            };

            let currentProfileData = false;

            allExistProfiles.forEach((obj) => {
                if(obj.ownerId == activeUserGuid) {
                    currentProfileData = obj;
                };
            });
            info["profileid"] = currentProfileData.id;
            info["username"] = currentProfileData.feedPageUrl;

            // console.log(info);
            setCurrentInfo(info);
            return info;
        };
    };
    async function logout() {
        if(Cookie.get("jwt")) {
            Cookie.remove("jwt");
            setToken(null);
            setActiveUserGuid(null);
            setCurrentInfo(null);
            window.location.reload();
        };
    };
    async function loadRandomHomeFeed(page=1, size=999999) {
        let data = [];
        let queryParameters = `?page=${page}&size=${size}`;
        let url = MEETZY_RESTAPI_ASPNET_ENDPOINTS.Post.getallwithpagination + queryParameters;
        data = await fetch(
            url,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        data = await data.json();
        for(let i=0; i<data.length; i++) {
            data[i]["username"] = await findUsername(data[i].profileId);
            const reactions = await loadPostReactions(data[i].id);
            data[i]["likes"] = reactions.like;
            data[i]["dislikes"] = reactions.dislike;
            data[i]["comments"] = await loadPostComments(data[i].id);
            data[i]["profileid"] = data[i].profileId;
        };
        // SORT DATA BEFORE SET TO USESATE, SORT BY CREATED TIME, HIGH TO LOW
        setHomeFeed(data.reverse());
    };
    async function loadFriends() {
        let friends = [];
        const request = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendsList.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        const allFriendsOfProfile = await request.json();
        for(let i=0; i<allFriendsOfProfile.length; i++) {
            if(allFriendsOfProfile[i].profileId == currentInfo.profileid) {
                let friendProfile = await fetch(
                    MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.getbyid + allFriendsOfProfile[i].friendId,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );
                friendProfile = await friendProfile.json();
                friends.push(friendProfile);
            } else if(allFriendsOfProfile[i].friendId == currentInfo.profileid) {
                let friendProfile = await fetch(
                    MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.getbyid + allFriendsOfProfile[i].profileId,
                    {
                        method: "GET",
                        headers: {
                            "Authorization": `Bearer ${token}`,
                            "Content-Type": "application/json"
                        }
                    }
                );
                friendProfile = await friendProfile.json();
                friends.push(friendProfile);
            };
        };
        setFriendsCount(friends.length);
        setFriendsData(friends);
        // console.log(friends)
        // addressline
        // bio
        // cityId
        // currentStatus
        // feedPageUrl
        // id
        // ipV4Address
        // ipV6Address
        // isPrivate
        // ownerId
        // profileImageId
    };
    async function homeFeedLoadMoreByScrollBottom() {
        // page is still, but create useState for size, set how much on load from loadRandomHomeFeed() which probably will 10
        // call loadRandomHomeFeed() with new homeFeed contents, if success, finish, else, findout how you can replace instead add
    };
    async function postCommentsLoadMoreByScrollBottom() {
        // save as homeFeedLoadMoreByScrollBottom(), but for comments
    };
    async function chatMessagesLoadMoreByScrollBottom() {
        // save as homeFeedLoadMoreByScrollBottom(), but for messages
    };
    async function notificationsLoadMoreByScrollBottom() {
         // save as homeFeedLoadMoreByScrollBottom(), but for notifications
    };
    async function friendsListLoadMoreByScrollBottom() {
         // save as homeFeedLoadMoreByScrollBottom(), but for friendcards
    };
    async function sortFriendCards() {
         // sort friendcards by their included messages created at date with useState on load and change
    };
    async function removePost() {
         // on profile page, with trash icon button, remove without verification modal
    };
    async function removeComment() {
         // on profile page, with trash icon button, remove without verification modal
    };
    async function giveReactionToPost(reactionType, postId) {
        // debugger;
        let newReaction;
        let existReactionId = false;
        let allExistPostReactions = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.PostReaction.getall,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        allExistPostReactions = await allExistPostReactions.json();
        for(let i=0; i<allExistPostReactions.length; i++) {
            if(allExistPostReactions[i].postId == postId && allExistPostReactions[i].profileId == currentInfo.profileid) {
                existReactionId = true;
                if(reactionType == allExistPostReactions[i].reactionType) {
                    await fetch(
                        MEETZY_RESTAPI_ASPNET_ENDPOINTS.PostReaction.delete + allExistPostReactions[i].id,
                        {
                            method: "DELETE",
                            headers: {
                                "Authorization": `Bearer ${token}`,
                                "Content-Type": "application/json"
                            }
                        }
                    );
                } else {
                    if(allExistPostReactions[i].reactionType == "like") {
                        await fetch(
                            MEETZY_RESTAPI_ASPNET_ENDPOINTS.PostReaction.update + allExistPostReactions[i].id,
                            {
                                method: "PUT",
                                headers: {
                                    "Authorization": `Bearer ${token}`,
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    reactionType: "dislike",
                                    profileId: currentInfo.profileid,
                                    postId: postId
                                })
                            }
                        );
                    } else if(allExistPostReactions[i].reactionType == "dislike") {
                        await fetch(
                            MEETZY_RESTAPI_ASPNET_ENDPOINTS.PostReaction.update + allExistPostReactions[i].id,
                            {
                                method: "PUT",
                                headers: {
                                    "Authorization": `Bearer ${token}`,
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    reactionType: "like",
                                    profileId: currentInfo.profileid,
                                    postId: postId
                                })
                            }
                        );
                    };
                    createNotificationForEvents("notification", {info: `post ${allExistPostReactions[i].reactionType}d`});
                };
                break;
            };
        };
        if(!existReactionId) {
            if(reactionType == "like") {
                newReaction = "like";
            } else if(reactionType == "dislike") {
                newReaction = "dislike";
            };
            createNotificationForEvents("notification", {info: `post ${reactionType}d`});
            const payload = {
                reactionType: newReaction,
                profileId: currentInfo.profileid,
                postId: postId
            };
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.PostReaction.create,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );
        };
        window.location.reload();
    };
    async function giveReactionToComment(reactionType, commentId) {
        let newReaction;
        let existReactionId = false;
        let allExistCommentReactions = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.CommentReaction.getall,
            {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        allExistCommentReactions = await allExistCommentReactions.json();
        for(let i=0; i<allExistCommentReactions.length; i++) {
            if(allExistCommentReactions[i].commentId == commentId && allExistCommentReactions[i].profileId == currentInfo.profileid) {
                existReactionId = true;
                if(reactionType == allExistCommentReactions[i].reactionType) {
                    await fetch(
                        MEETZY_RESTAPI_ASPNET_ENDPOINTS.CommentReaction.delete + allExistCommentReactions[i].id,
                        {
                            method: "DELETE",
                            headers: {
                                "Authorization": `Bearer ${token}`,
                                "Content-Type": "application/json"
                            }
                        }
                    );
                } else {
                    if(allExistCommentReactions[i].reactionType == "like") {
                        await fetch(
                            MEETZY_RESTAPI_ASPNET_ENDPOINTS.CommentReaction.update + allExistCommentReactions[i].id,
                            {
                                method: "PUT",
                                headers: {
                                    "Authorization": `Bearer ${token}`,
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    reactionType: "dislike",
                                    profileId: currentInfo.profileid,
                                    commentId: commentId
                                })
                            }
                        );
                    } else if(allExistCommentReactions[i].reactionType == "dislike") {
                        await fetch(
                            MEETZY_RESTAPI_ASPNET_ENDPOINTS.CommentReaction.update + allExistCommentReactions[i].id,
                            {
                                method: "PUT",
                                headers: {
                                    "Authorization": `Bearer ${token}`,
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify({
                                    reactionType: "like",
                                    profileId: currentInfo.profileid,
                                    commentId: commentId
                                })
                            }
                        );
                    };
                    createNotificationForEvents("notification", {info: `comment ${allExistCommentReactions[i].reactionType}d`});
                };
                break;
            };
        };
        if(!existReactionId) {
            if(reactionType == "like") {
                newReaction = "like";
            } else if(reactionType == "dislike") {
                newReaction = "dislike";
            };
            createNotificationForEvents("notification", {info: `comment ${reactionType}d`});
            const payload = {
                reactionType: newReaction,
                profileId: currentInfo.profileid,
                commentId: commentId
            };
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.CommentReaction.create,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );
        };
        // ■► CREATE NEW NOTIFICATION HERE ◄■ //
        window.location.reload();
    };
    async function sendMessage(chatId, senderId, receiverId) {
        const payload = {
            isRead: false,
            textContent: document.querySelector("textarea#sendnewmessage").value,
            senderProfileId: currentInfo.profileid,
            receiverProfileId: receiverId || chatboxModal.friendId
        };
        if(!chatId) {
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.Chat.create,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        profileNo1Id: senderId || currentInfo.profileid,
                        profileNo2Id: receiverId || chatboxModal.friendId
                    })
                }
            );
            let allExistChats = await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.Chat.getall,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );
            allExistChats = await allExistChats.json();
            allExistChats.map(
                chat => {
                    if(chat.profileNo1Id == senderId || chat.profileNo1Id == chatboxModal.friendId) {
                        payload["chatId"] = chat.id;
                    } else if(chat.profileNo2Id == chatboxModal.friendId || chat.profileNo2Id == senderId) {
                        payload["chatId"] = chat.id;
                    };
                }
            );
        } else {
            payload["chatId"] = chatId;
        };
        await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Message.create,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );
        loadMessages(receiverId);
        document.querySelector("textarea#sendnewmessage").value = "";
    };
    async function loadMessages(friendId) {
        let selectedChat;
        let chatInbox = [];
        let chatData = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Chat.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        chatData = await chatData.json();
        for(let i=0; i<chatData.length; i++) {
            const condition1 = chatData[i].profileNo1Id == currentInfo.profileid && chatData[i].profileNo2Id == friendId;
            const condition2 = chatData[i].profileNo2Id == currentInfo.profileid && chatData[i].profileNo1Id == friendId;
            if(condition1) {
                selectedChat = chatData[i].id;
                break;
            } else if(condition2) {
                selectedChat = chatData[i].id;
                break;
            };
        };

        const request = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Message.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        const messages = await request.json();
        for(let i=0; i<messages.length; i++) {
            if (messages[i].chatId == selectedChat) {
                const data = {
                    chatId: selectedChat,
                    messageId: messages[i].id,
                    messageContent: messages[i].textContent,
                    timeStamp: messages[i].createdAt,
                    isRead: messages[i].isRead,
                    senderId: currentInfo.profileid,
                    receiverId: friendId
                };
                if(messages[i].senderProfileId == friendId) {
                    data["sentBy"] = "friend"
                } else if(messages[i].senderProfileId == currentInfo.profileid) {
                    data["sentBy"] = "me"
                };
                chatInbox.push(data);
            };
        };
        setDirectMessages(chatInbox);
    };
    async function searchProfiles() {
        const result = [];
        let allProfiles = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        allProfiles = await allProfiles.json();
        for(let i=0; i<allProfiles.length; i++) {
            if(allProfiles[i].feedPageUrl.includes(searchQuery)) {
                result.push(allProfiles[i]);
            };
        };
        setSearchResult(result);
    };
    async function loadNotifications() {
        const result = [];
        const requestNotifications = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Notification.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        const responseNotifications = await requestNotifications.json();
        const friendRequests = await loadFriendRequests();
        const allNotifications = [...friendRequests, ...responseNotifications];
        const timeStamps = [];
        for(let i=0; i<allNotifications.length; i++) {
            timeStamps.push(allNotifications[i].createdAt);
        };
        timeStamps.sort().reverse();
        for(let j=0; j<timeStamps.length; j++) {
            for(let i=0; i<allNotifications.length; i++) {
                if(allNotifications[i].createdAt == timeStamps[j]) {
                    let data = {
                        // id
                        // icon
                        // message
                        // status // accepted pending rejected null
                        // date
                        // type // notification friend_request
                    };
                    if(allNotifications[i].targetProfileId == undefined && allNotifications[i].senderProfileId) {
                        // debugger;
                        // friend request (id, status, senderProfileId, receiverProfileId)
                        if(allNotifications[i].status == "accepted") {
                            data["type"] = "friend_request";
                            data["id"] = allNotifications[i].id;
                            data["date"] = allNotifications[i].createdAt;
                            if(allNotifications[i].receiverProfileId == currentInfo.profileid) {
                                data["message"] = "Friend request accepted.";
                            } else if(allNotifications[i].senderProfileId == currentInfo.profileid) {
                                data["message"] = "Your sent friend request is accepted.";
                            };
                            data["icon"] = "bi-check-circle";
                            data["status"] = "accepted";
                            data["senderProfileId"] = allNotifications[i].senderProfileId;
                            result.push(data);
                        } else if(allNotifications[i].status == "pending" && allNotifications[i].receiverProfileId == currentInfo.profileid) {
                            data["type"] = "friend_request";
                            data["id"] = allNotifications[i].id;
                            data["date"] = allNotifications[i].createdAt;
                            data["icon"] = "bi-question-circle";
                            let senderUsername = await fetch(
                                MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.getbyid + allNotifications[i].senderProfileId,
                                {
                                    method: "GET",
                                    headers: {
                                        "Authorization": `Bearer ${token}`,
                                        "Content-Type": "application/json"
                                    }
                                }
                            );
                            senderUsername = await senderUsername.json();
                            senderUsername = senderUsername.feedPageUrl;
                            data["message"] = `${senderUsername} wants to be friend.`;
                            data["status"] = "pending";
                            data["senderProfileId"] = allNotifications[i].senderProfileId;
                            result.push(data);
                        } else if(allNotifications[i].status == "rejected") {
                            data["type"] = "friend_request";
                            data["id"] = allNotifications[i].id;
                            data["date"] = allNotifications[i].createdAt;
                            if(allNotifications[i].receiverProfileId == currentInfo.profileid) {
                                data["message"] = "Friend request rejected.";
                            } else if(allNotifications[i].senderProfileId == currentInfo.profileid) {
                                data["message"] = "Your sent friend request is rejected.";
                            };
                            data["icon"] = "bi-x-circle";
                            data["status"] = "rejected";
                            data["senderProfileId"] = allNotifications[i].senderProfileId;
                            result.push(data);
                        };
                    } else {
                        // notification (id, info, isRead, targetProfileId)
                        if(allNotifications[i].info.includes("disliked") && allNotifications[i].targetProfileId == currentInfo.profileid) {
                            data["type"] = "notification";
                            data["id"] = allNotifications[i].id;
                            data["date"] = allNotifications[i].createdAt;
                            data["status"] = null;
                            data["icon"] = "bi-hand-thumbs-down";
                            if(allNotifications[i].info.includes("post")) {
                                data["message"] = "Your post got a new disliked.";
                            } else if(allNotifications[i].info.includes("comment")) {
                                data["message"] = "Your comment got a new disliked.";
                            };
                            result.push(data);
                        } else if(allNotifications[i].info.includes("liked") && allNotifications[i].targetProfileId == currentInfo.profileid) {
                            data["type"] = "notification";
                            data["id"] = allNotifications[i].id;
                            data["date"] = allNotifications[i].createdAt;
                            data["status"] = null;
                            data["icon"] = "bi-hand-thumbs-up";
                            if(allNotifications[i].info.includes("post")) {
                                data["message"] = "Your post got a new like.";
                            } else if(allNotifications[i].info.includes("comment")) {
                                data["message"] = "Your comment got a new like.";
                            };
                            result.push(data);
                        } else if(allNotifications[i].targetProfileId == currentInfo.profileid) {
                            data["type"] = "notification";
                            data["id"] = allNotifications[i].id;
                            data["date"] = allNotifications[i].createdAt;
                            data["status"] = null;
                            data["icon"] = "bi-info-circle";
                            if(allNotifications[i].info.includes("post")) {
                                data["message"] = "Your friend shared new post.";
                            } else if(allNotifications[i].info.includes("comment")) {
                                data["message"] = "Your friend shared new comment.";
                            };
                            result.push(data);
                        };
                    };
                };
            };
        };
        setNotificationPool(result);
        // pool for friendrequest and alerts, icons by action, load fake data with current static html text
    };
    async function createNotificationForEvents(type, data) {
        let payload = {};
        if(type == "friend_request") {
            payload = {
                status: data.status || "pending",
                receiverProfileId: data.receiverProfileId,
                senderProfileId: currentInfo.profileid
            };
            await sendFriendRequest(payload);
        } else if(type == "notification") {
            payload = {
                info: data.info,
                isRead: false,
                targetProfileId: currentInfo.profileid
            };
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.Notification.create,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(payload)
                }
            );
        };
    };
    async function loadFriendRequests() {
        const result = [];
        const request = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendRequest.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        const response = await request.json();
        for(let i=0; i<response.length; i++) {
            if(response[i].receiverProfileId == currentInfo.profileid || response[i].senderProfileId == currentInfo.profileid) {
                result.push(response[i]);
            };
        };
        return result;
    };
    async function answerToFriendRequest(reaction, requestId, senderProfileId) {
        if(reaction == "allow" && requestId) {
            // find that friendRequest, update status
            const dataUpdateStatus = {
                receiverProfileId: currentInfo.profileid,
                senderProfileId: senderProfileId,
                status: "accepted"
            };
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendRequest.update + requestId,
                {
                    method: "PUT",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dataUpdateStatus)
                }
            );
            // create new friendslist
            const dataCreateFriendship = {
                profileId: senderProfileId,
                friendId: currentInfo.profileid
            };
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendsList.create,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dataCreateFriendship)
                }
            );
        } else if(reaction == "deny" && requestId) {
            // find that friendRequest, update status
            const dataUpdateStatus = {
                receiverProfileId: currentInfo.profileid,
                senderProfileId: senderProfileId,
                status: "rejected"
            };
            console.log(dataUpdateStatus)
            await fetch(
                MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendRequest.update + requestId,
                {
                    method: "PUT",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dataUpdateStatus)
                }
            );
        };
        window.location.reload();
    };
    async function sendFriendRequest(data) {
        await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendRequest.create,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            }
        );
        // window.location.reload();
        // setNotificationPool(prevState => [...prevState, { ...data, type: "friend_request" }]);
    };
    async function removeFromFriendship(profileId) {
        await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.FriendsList.delete + profileId,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        window.location.reload();
    };
    async function createNewPost() {
        const payload = {
            textContent: `${document.querySelector("#share_a_new_post").value}`,
            // location: ,
            profileId: currentInfo.profileid
        };
        await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Post.create,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );
        createNotificationForEvents("notification", {info: "post created"});
        window.location.reload();
    };
    async function createNewComment(postId) {
        const payload = {
            text: `${document.querySelector("#newcomment_text").value}`,
            postId: postId,
            profileId: currentInfo.profileid
        };
        await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Comment.create,
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            }
        );
        createNotificationForEvents("notification", {info: "comment created"});
        window.location.reload();
    };
    async function findUsername(profileId) {
        let profileData = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Profile.getbyid + profileId,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        profileData = await profileData.json();
        return profileData.feedPageUrl;
    };
    async function loadPostComments(postId) {
        const result = [];
        let comments = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.Comment.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        comments = await comments.json();
        for(let i=0; i<comments.length; i++) {
            if(comments[i].postId == postId) {
                comments[i]["username"] = await findUsername(comments[i].profileId);
                const reactions = await loadCommentReactions(comments[i].id);
                comments[i]["likes"] = reactions.like;
                comments[i]["dislikes"] = reactions.dislike;
                result.push(comments[i]);
            };
        };
        return result;
    };
    async function loadPostReactions(postId) {
        let counterLike = 0;
        let counterDislike = 0;
        let allPostReactions = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.PostReaction.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        allPostReactions = await allPostReactions.json();
        for(let i=0; i<allPostReactions.length; i++) {
            if(allPostReactions[i].postId == postId && allPostReactions[i].reactionType == "like") {
                counterLike++;
            };
            if(allPostReactions[i].postId == postId && allPostReactions[i].reactionType == "dislike") {
                counterDislike++;
            };
        };
        return {like: counterLike, dislike: counterDislike};
    };
    async function loadCommentReactions(commentId) {
        let counterLike = 0;
        let counterDislike = 0;
        let allCommentReactions = await fetch(
            MEETZY_RESTAPI_ASPNET_ENDPOINTS.CommentReaction.getall,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );
        allCommentReactions = await allCommentReactions.json();
        for(let i=0; i<allCommentReactions.length; i++) {
            if(allCommentReactions[i].commentId == commentId && allCommentReactions[i].reactionType == "like") {
                counterLike++;
            };
            if(allCommentReactions[i].commentId == commentId && allCommentReactions[i].reactionType == "dislike") {
                counterDislike++;
            };
        };
        return {like: counterLike, dislike: counterDislike};
    };
    function handleNavbarMenu(onLoadCall) {
        const menu = document.querySelector(".index_navbar");
        const overlay = document.querySelector(".index_navbar_overlay");
        if(maxWidth > 768) {
            menu.classList.remove("open");
            overlay.classList.remove("open");
            setNavbarMenu(false);
        } else if(maxWidth <= 768 && !navbarMenu && onLoadCall) {
            menu.classList.add("open");
            overlay.classList.add("open");
            setNavbarMenu(true);
        } else if(maxWidth <= 768 && navbarMenu && onLoadCall) {
            menu.classList.remove("open");
            overlay.classList.remove("open");
            setNavbarMenu(false);
        } else if(maxWidth <= 768 && !onLoadCall) {
            if(menu.classList.contains("open")) {
                menu.classList.remove("open");
                overlay.classList.remove("open");
            };
            setNavbarMenu(false);
        };
    };
    function handleFriendsMenu(onLoadCall) {
        const menu = document.querySelector(".index_friends");
        const overlay = document.querySelector(".index_friends_overlay");
        if(maxWidth > 768) {
            menu.classList.remove("open");
            overlay.classList.remove("open");
            setFriendsMenu(false);
        } else if(maxWidth <= 768 && !friendsMenu && onLoadCall) {
            menu.classList.add("open");
            overlay.classList.add("open");
            setFriendsMenu(true);
        } else if(maxWidth <= 768 && friendsMenu && onLoadCall) {
            menu.classList.remove("open");
            overlay.classList.remove("open");
            setFriendsMenu(false);
        } else if(maxWidth <= 768 && !onLoadCall) {
            if(menu.classList.contains("open")) {
                menu.classList.remove("open");
                overlay.classList.remove("open");
            };
            setFriendsMenu(false);
        };
    };
    
    
    useEffect(() => {
        if(isSearchFocused && searchQuery.length > 0) {
            setSearchDropdownVisibility(true);
        } else {
            setSearchDropdownVisibility(false);
        };
    }, [isSearchFocused, searchQuery]);
    useEffect(() => {
        const data = verifyToken();
        if(data) {
            setToken(data.token);
            setActiveUserGuid(data.userId);
        } else if(data == null) {
            // setToken(null);
            // setActiveUserGuid(null);
            // setCurrentInfo(null);
            logout();
            // alert user for login
        } else if(data == false) {
            // setToken(null);
            // setActiveUserGuid(null);
            // setCurrentInfo(null);
            logout();
        } else {
            // temporary for safety if there is another possiblity
        };
    }, []);
    useEffect(() => {
        const element = document.querySelector(".chatbox > div");
        if(element) {
            element.scrollTop = element.scrollHeight;
        };
    }, [chatboxModal]);
    useEffect(() => {
        handleNavbarMenu(null);
        handleFriendsMenu(null);
    }, [maxWidth]);
    useEffect(() => {
        if(token) {
            loadRandomHomeFeed();
            activeUserInfo();
        };
    }, [token]);
    useEffect(() => {
        if(token) {
            loadFriends();
            loadNotifications();
        };
    }, [currentInfo]);
    
    
    return (
        <main className="index">
            {/* ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ */}
            {/* add loading overlay */}
            {/* notification popup slide enters when actions occurs, notifiy SUCCESSFULLY REGISTERED, LOGGED IN, NEW POST CREATED, etc */}
            <button className="menu-toggle" onClick={handleNavbarMenu}>☰</button>
            <button className="friends-toggle" onClick={handleFriendsMenu}>×</button>
            {/* ■■■■■■■■■■■■■■■■■■■■■■■■■■■■■■ */}
            <div className="index_navbar_overlay"></div>
            <aside className="index_navbar">
                <div className="navbar__logo">
                    <img src="./src/assets/logo/meetzy_logo_white.png" alt="logo" width="200px" />
                </div>
                <nav className="navbar__options">
                    {currentInfo?.role == "Admin" && <>
                        <div>
                            <i className="bi bi-journal-text"></i>
                            <Link to="/admin/activities">Activity Logs</Link>
                        </div>
                        <div>
                            <i className="bi bi-speedometer2"></i>
                            <Link to="/admin/dashboard">Dashboard</Link>
                        </div>
                        <div>
                            <i className="bi bi-table"></i>
                            <Link to="/admin/tables">Rest of Tables</Link>
                        </div>
                    </>}
                    <div>
                        <i className="bi bi-compass"></i>
                        <Link to="/">Explore</Link>
                    </div>
                    <div>
                        <i className="bi bi-info-circle"></i>
                        <Link to="/about">About</Link>
                    </div>
                    <div>
                        <i className="bi bi-envelope"></i>
                        <Link to="/contact">Contact</Link>
                    </div>
                    <div>
                        <i className="bi bi-gear"></i>
                        <Link to="/settings">Settings</Link>
                    </div>
                </nav>
                <div className="navbar__profile">
                    {notifyModal && <div className="navbar__profile_notifymodal modal">
                        {notificationPool.length ? notificationPool.map(
                            (notification, index) => {
                                console.log(notification)
                                return (
                                    <div className="notifymodalcard" id={`notifymodalcard_${index}`} key={`notifymodalcard_${notification.id}`}>
                                        <p>{notification.date}</p>
                                        <i className={`bi ${notification.icon}`}></i>
                                        {notification.message}
                                        {/* {(notification.status == "pending" && notification.type == "friend_request") &&  */}
                                        {(notification.status == "pending" && notification.type == "friend_request") && 
                                        <div>
                                            <button onClick={() => {
                                                answerToFriendRequest("deny", notification.id, notification.senderProfileId);
                                            }}>
                                                <i className="bi bi-x-circle"></i>
                                                <span>deny</span>
                                            </button>
                                            <button onClick={() => {
                                                answerToFriendRequest("allow", notification.id, notification.senderProfileId);
                                            }}>
                                                <i className="bi bi-check-circle"></i>
                                                <span>allow</span>
                                            </button>
                                        </div>}
                                    </div>
                                );
                            }
                        ) : <span>You have no activity yet.</span>}
                    </div>}
                    <div className="navbar__profile_avatar">
                        <img src={defaultProfileImage} alt="avatar" />
                    </div>
                    <hr />
                    <div className="navbar__profile_details">
                        <div className="navbar__profile_details_fullname">
                            <span>{currentInfo?.firstname}</span>
                            <span>{currentInfo?.lastname}</span>
                        </div>
                        <div className="navbar__profile_details_link">
                            <Link to={`/profile?feed=${currentInfo?.username}`}>show profile</Link>
                        </div>
                    </div>
                    <hr />
                    <div className="navbar__profile_logout">
                        <button>
                            {unreadNotCount > 0 && <p>{unreadNotCount}</p>}
                            <i className="bi bi-bell"></i>
                            <span onClick={() => {
                                // if(!notifyModal) {
                                //     loadNotifications();
                                // }
                                setNotifyModal((prev) => !prev);
                            }}>notifications</span>
                        </button>
                        <button onClick={logout}>
                            <i className="bi bi-box-arrow-right"></i>
                            <span>logout</span>
                        </button>
                    </div>
                </div>
            </aside>
            <main className="index_home">
                <header className="home__header">
                    <div className="home__search">
                        <div className="home__search_searchbar">
                            <input 
                            type="search" 
                            placeholder="Find people" 
                            value={searchQuery} 
                            id="search_input"
                            onChange={e => {
                                setSearchQuery(e.target.value)
                                searchProfiles();
                            }} 
                            onFocus={() => setIsSearchFocused(true)} 
                            onBlur={() => setIsSearchFocused(false)} 
                            />
                            {/* <button>
                                <i className="bi bi-search"></i>
                            </button> */}
                        </div>
                        {searchDropdownVisibility && <div className="home__search_resultdropdown">
                            {/* loop matching data only, create searchcard */}
                            {/* result <Link> cards with scoll-y for top 10 */}
                            {searchResult.length ? searchResult.map(
                                (profile, index) => {
                                    return (
                                        <Link 
                                        to={`/profile?feed=${profile.feedPageUrl}`} 
                                        className="profilesearchcard" 
                                        id={`profilesearchcard_${index}`} 
                                        key={`profilesearchcard_${index}`}
                                        >
                                            <span>
                                                <img src={defaultProfileImage} alt="avatar" />
                                            </span>
                                            <span>
                                                <span>{profile.feedPageUrl}</span>
                                            </span>
                                        </Link>
                                    );
                                }
                            ) : <span>No Match Found</span>}
                        </div>}
                    </div>
                </header>
                <section className="home__explore">
                    <div className="home__newpost">
                        <button onClick={() => setPostModal(true)}>add new post</button>
                        {postModal && <div className="home_newpost_postmodal_overlay"></div>}
                        {postModal && <div className="home_newpost_postmodal modal">
                            {/* // no extensions, comments and post also in a modal */}
                            <button onClick={() => setPostModal(false)}>×</button>
                            <h3>share your post</h3>
                            <textarea name="share_a_new_post" id="share_a_new_post" placeholder="Share a post"></textarea>
                            {/* <input type="file" name="" id="" /> */}
                            <div>
                                <button onClick={() => {
                                    document.querySelector("#share_a_new_post").value = "";
                                    setPostModal(false);
                                }}>cancel</button>
                                <button onClick={() => {
                                    createNewPost();
                                    document.querySelector("#share_a_new_post").value = "";
                                    setPostModal(false);
                                }}>share</button>
                            </div>
                        </div>}
                    </div>
                    {/* get a mix from all exist posts, packs like paginated, not same postid if exist in pool, bring by scroll down to bottom */}
                    {
                        homeFeed.map(
                            (post, index) => {
                                return (
                                    <article className="postcard" id={"postcard_"+index} key={post.id}>
                                        <div className="postcard__top">
                                            <div className="postcard__top_avatar">
                                                <img src={post.profileImageId || defaultProfileImage} alt="avatar" />
                                            </div>
                                            <div className="postcard__top_credentials">
                                                <span>{post.username}</span>
                                            </div>
                                            <div className="postcard__top_misc">
                                                <p>{post.createdAt}</p>
                                                {(friendsData && post.profileid != currentInfo.profileid) && friendsData.map((friend) => {
                                                    if(friend.id == post.profileid) {
                                                        return (
                                                            <button key={"removefriendbtn_"+post.profileid} onClick={
                                                                () => {
                                                                    removeFromFriendship(post.profileid);
                                                                }
                                                            }>remove from friend</button>
                                                        )
                                                    } else {
                                                        return (
                                                            <button key={"addfriendbtn_"+post.profileid} onClick={
                                                                () => {
                                                                    createNotificationForEvents("friend_request", {receiverProfileId: post.profileid});
                                                                }
                                                            }>send friend request</button>
                                                        )
                                                    }
                                                })}
                                                {(friendsData.length == 0 && post.profileid != currentInfo.profileid) && <button key={"addfriendbtn_"+post.profileid} onClick={
                                                    () => {
                                                        createNotificationForEvents("friend_request", {receiverProfileId: post.profileid});
                                                    }
                                                }>send friend request</button>}
                                            </div>
                                        </div>
                                        <hr />
                                        <div className="postcard__middle">
                                            {/* IMG IF THERE IS | <img src="" alt="" /> */}
                                            <span>
                                                {post.textContent}
                                                {post.location && (<><hr />(location: {post.location})</>)}
                                            </span>
                                        </div>
                                        <hr />
                                        <div className="postcard__bottom">
                                            <div className="postcard__bottom_reactions">
                                                <button onClick={() => {giveReactionToPost("like", post.id)}}>
                                                    <i className="bi bi-hand-thumbs-up-fill"></i>
                                                    <span>{post.likes}</span>
                                                </button>
                                                <button onClick={() => {giveReactionToPost("dislike", post.id)}}>
                                                    <i className="bi bi-hand-thumbs-down-fill"></i>
                                                    <span>{post.dislikes}</span>
                                                </button>
                                            </div>
                                            <div className="postcard__bottom_comments">
                                                <button onClick={() => setCommentsModal(true)}>
                                                    <span onClick={(event) => {
                                                        setCommentData(post.comments);
                                                        setCommentsOfPost(post.id);
                                                    }}>show comments ({post.comments.length})</span>
                                                    <i className="bi bi-chat"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            }
                        )
                    }

                    {commentsModal && <div className="postcard__commentsmodal_overlay"></div>}
                    {commentsModal && <div className="postcard__commentsmodal modal">
                        <button onClick={() => {
                            setCommentsModal(false);
                            // setCommentData([]);
                        }}>×</button>
                        <h3> Comments ({commentData.length}) </h3>
                        {/* comments if it has with cards */}
                        <div className="postcard__commentsmodal_newcomment">
                            <h4>write a comment</h4>
                            <textarea name="newcomment_text" id="newcomment_text" placeholder="Comment" spellCheck></textarea>
                            <button onClick={() => {
                                createNewComment(commentsOfPost);
                            }}>send</button>
                        </div>
                        {commentData.length ? commentData?.map((comment,index) => {
                            return (
                                <div className="commentcard" id={"commentcard_"+index} key={comment.id}>
                                    <div className="commentcard__credentials">
                                        <span>{comment.username} | {comment.createdAt}</span>
                                    </div>
                                    <div className="commentcard__text">
                                        <span>{comment.text}</span>
                                    </div>
                                    <div className="commentcard__reactions">
                                        <button onClick={() => {
                                            giveReactionToComment("like", comment.id);
                                        }}>
                                            <i className="bi bi-hand-thumbs-up-fill"></i>
                                            <span>{comment.likes}</span>
                                        </button>
                                        <button onClick={() => {
                                            giveReactionToComment("dislike", comment.id);
                                        }}>
                                            <i className="bi bi-hand-thumbs-down-fill"></i>
                                            <span>{comment.dislikes}</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        }) : <span>EMPTY</span>}
                    </div>}
                </section>
            </main>
            <div className="index_friends_overlay"></div>
            <aside className="index_friends">
                <h3>friends ({friendsCount}):</h3>
                {chatboxModal.status == "open" && <div className="chatbox">
                    <button onClick={() => setChatboxModal({status: "close", chatcardId: null, friendId: null, friendUsername: null})}> × </button>
                    {/* <hr /> */}
                    {/* <br /> */}
                    <div>
                        {/* messagecards from db */}
                        {directMessages.length ? directMessages.map(
                            (message, index) => {
                                const readStatusClass = "read" ? message.isRead : "unread";
                                return (
                                    <div className={`messagecard ${message.sentBy} ${readStatusClass}`} id={`messagecard_${index}`} key={`messagecard_${message.messageId}`}>
                                        <p>{message.timeStamp}</p>
                                        {/* <img src="" alt="photo" /> */} {/* if there is */}
                                        <span>{message.messageContent}</span>
                                    </div>
                                );
                            }
                        ) : <span>Start a Conversation</span>}
                    </div>
                    <div className="writemessage">
                        <textarea type="text" id="sendnewmessage" name="sendnewmessage" placeholder="Send a message" />
                        <button onClick={
                            () => {
                                let isChatExist = false;
                                let senderId;
                                let receiverId;
                                if(directMessages.length) {
                                    isChatExist = directMessages[0].chatId;
                                    senderId = directMessages[0].senderId;
                                    receiverId = directMessages[0].receiverId;
                                };
                                sendMessage(isChatExist, senderId, receiverId);
                            }
                        }>send</button>
                    </div>
                </div>}
                <div>
                    {/* loop inside friendslist, if nothing here, say empty */}
                    {friendsCount ? friendsData.map(
                        (profile, index) => {
                            return (
                                <button className="friendcard" id={`friendcard_${index}`} onClick={() => {
                                    setChatboxModal(
                                        {
                                            status: "open",
                                            chatcardId: null,
                                            friendId: profile.id,
                                            friendUsername: profile.feedPageUrl
                                        }
                                    );
                                    loadMessages(profile.id);
                                }} key={`friendcard_${index}`}>
                                    <span>
                                        <img src={profile.profileImageId || defaultProfileImage} alt="avatar" />
                                    </span>
                                    <span>
                                        <span>{profile.feedPageUrl}</span>
                                    </span>
                                </button>
                            );
                        }
                    ) : <span>You have no friend</span>}
                </div>
            </aside>
        </main>
    );
};

export default Home;
