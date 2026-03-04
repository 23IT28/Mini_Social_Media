const twittBackend = (function() {
    let database = {
        users: [
            {
                id: 1,
                name: "John Smith",
                email: "john@example.com",
                username: "johnsmith",
                password: "password123",
                avatar: "JS",
                followers: [],
                following: [],
                posts: []
            },
            {
                id: 2,
                name: "Jane Doe",
                email: "jane@example.com",
                username: "janedoe",
                password: "password123",
                avatar: "JD",
                followers: [],
                following: [],
                posts: []
            },
            {
                id: 3,
                name: "Alex Johnson",
                email: "alex@example.com",
                username: "alexj",
                password: "password123",
                avatar: "AJ",
                followers: [],
                following: [],
                posts: []
            }
        ],
        posts: [
            {
                id: 1,
                userId: 2,
                content: "Just launched my new website! Built with React and Node.js. So excited to share it with everyone! #WebDevelopment #ReactJS",
                timestamp: "2h ago",
                media: null,
                likes: 89,
                comments: 24,
                retweets: 12
            },
            {
                id: 2,
                userId: 3,
                content: "Just completed a 10km run! Feeling great and energized for the day. #Fitness #Running",
                timestamp: "4h ago",
                media: null,
                likes: 127,
                comments: 42,
                retweets: 18
            },
            {
                id: 3,
                userId: 3,
                content: "Breaking: New AI model can generate realistic images from text descriptions. This could revolutionize content creation. #AI #Tech",
                timestamp: "6h ago",
                media: null,
                likes: 1200,
                comments: 156,
                retweets: 324
            }
        ],
        notifications: [
            {
                id: 1,
                userId: 1,
                type: "like",
                fromUser: 2,
                content: "liked your post",
                timestamp: "10 minutes ago"
            },
            {
                id: 2,
                userId: 1,
                type: "retweet",
                fromUser: 3,
                content: "retweeted your post",
                timestamp: "2 hours ago"
            },
            {
                id: 3,
                userId: 1,
                type: "follow",
                fromUser: 3,
                content: "started following you",
                timestamp: "1 day ago"
            },
            {
                id: 4,
                userId: 1,
                type: "comment",
                fromUser: 2,
                content: "commented on your post",
                timestamp: "2 days ago"
            }
        ],
        messages: [],
        comments: []
    };

    try {
        const savedData = localStorage.getItem('twittDatabase');
        if (savedData) {
            database = JSON.parse(savedData);
            // Ensure comments and messages arrays exist
            if (!database.comments) {
                database.comments = [];
            }
            if (!database.messages) {
                database.messages = [];
            }
        }
    } catch (e) {
        console.error('Error loading from localStorage:', e);
    }

    function saveToStorage() {
        try {
            localStorage.setItem('twittDatabase', JSON.stringify(database));
        } catch (e) {
            console.error('Error saving to localStorage:', e);
        }
    }
    function authenticateUser(username, password) {
        return database.users.find(u => u.username === username && u.password === password);
    }

    function checkUserExists(username) {
        return database.users.some(u => u.username === username);
    }

    function createUser(name, email, username, password) {
        const newUser = {
            id: database.users.length > 0 ? Math.max(...database.users.map(u => u.id)) + 1 : 1,
            name,
            email,
            username,
            password,
            avatar: name.split(' ').map(n => n[0]).join(''),
            followers: [],
            following: [],
            posts: []
        };
        
        database.users.push(newUser);
        saveToStorage();
        return newUser;
    }

    function getUserById(id) {
        return database.users.find(u => u.id === id);
    }

    function getAllUsers() {
        return database.users;
    }

    function searchUsers(query) {
        if (!query) return database.users;
        
        return database.users.filter(user => 
            user.username.toLowerCase().includes(query.toLowerCase()) || 
            user.name.toLowerCase().includes(query.toLowerCase())
        );
    }

    function followUser(userId, userToFollowId) {
        const user = database.users.find(u => u.id === userId);
        const userToFollow = database.users.find(u => u.id === userToFollowId);
        
        if (user && userToFollow) {
            if (!user.following.includes(userToFollowId)) {
                user.following.push(userToFollowId);
            }
            
            if (!userToFollow.followers.includes(userId)) {
                userToFollow.followers.push(userId);
            }
            
            saveToStorage();
            return true;
        }
        
        return false;
    }

    function unfollowUser(userId, userToUnfollowId) {
        const user = database.users.find(u => u.id === userId);
        const userToUnfollow = database.users.find(u => u.id === userToUnfollowId);
        
        if (user && userToUnfollow) {
            user.following = user.following.filter(id => id !== userToUnfollowId);
            userToUnfollow.followers = userToUnfollow.followers.filter(id => id !== userId);
            
            saveToStorage();
            return true;
        }
        
        return false;
    }

    // Post functions
    function createPost(userId, content, media = null) {
        const newPost = {
            id: database.posts.length > 0 ? Math.max(...database.posts.map(p => p.id)) + 1 : 1,
            userId,
            content,
            timestamp: "Just now",
            media,
            likes: 0,
            comments: 0,
            retweets: 0
        };
        
        database.posts.unshift(newPost);
        const user = database.users.find(u => u.id === userId);
        if (user) {
            user.posts.push(newPost.id);
        }
        
        saveToStorage();
        return newPost;
    }

    function getPostsForUser(userId) {
        const user = database.users.find(u => u.id === userId);
        if (!user) return [];
        
        let allPosts;
        
        // If user is not following anyone, show all posts (like Twitter)
        if (user.following.length === 0) {
            allPosts = [...database.posts];
        } else {
            const followingPosts = database.posts.filter(post => 
                user.following.includes(post.userId)
            );
            
            const userPosts = database.posts.filter(post => 
                post.userId === userId
            );
            
            allPosts = [...followingPosts, ...userPosts];
        }
        
        return allPosts.sort((a, b) => b.id - a.id);
    }

    function addNotification(userId, type, fromUser, content, timestamp) {
        const newNotification = {
            id: database.notifications.length > 0 ? Math.max(...database.notifications.map(n => n.id)) + 1 : 1,
            userId,
            type,
            fromUser,
            content,
            timestamp
        };
        
        database.notifications.unshift(newNotification);
        saveToStorage();
        return newNotification;
    }

    function getNotificationsForUser(userId) {
        return database.notifications.filter(n => n.userId === userId);
    }

    // Like function
    function likePost(postId, userId) {
        const post = database.posts.find(p => p.id === postId);
        if (post) {
            if (!post.likedBy) {
                post.likedBy = [];
            }
            if (!post.likedBy.includes(userId)) {
                post.likedBy.push(userId);
                post.likes += 1;
                
                if (post.userId !== userId) {
                    addNotification(
                        post.userId,
                        "like",
                        userId,
                        "liked your post",
                        "Just now"
                    );
                }
                saveToStorage();
                return true;
            }
        }
        return false;
    }

    // Unlike function
    function unlikePost(postId, userId) {
        const post = database.posts.find(p => p.id === postId);
        if (post && post.likedBy) {
            post.likedBy = post.likedBy.filter(id => id !== userId);
            post.likes = Math.max(0, post.likes - 1);
            saveToStorage();
            return true;
        }
        return false;
    }

    // Comment function
    function commentOnPost(postId, userId, content) {
        const post = database.posts.find(p => p.id === postId);
        if (post) {
            // Ensure comments array exists
            if (!database.comments) {
                database.comments = [];
            }
            
            const newComment = {
                id: database.comments.length > 0 ? Math.max(...database.comments.map(c => c.id)) + 1 : 1,
                postId,
                userId,
                content,
                timestamp: "Just now"
            };
            
            database.comments.push(newComment);
            post.comments += 1;
            
            if (post.userId !== userId) {
                addNotification(
                    post.userId,
                    "comment",
                    userId,
                    "commented on your post",
                    "Just now"
                );
            }
            
            saveToStorage();
            return newComment;
        }
        return null;
    }

    // Get comments for post
    function getCommentsForPost(postId) {
        if (!database.comments) {
            database.comments = [];
        }
        return database.comments
            .filter(c => c.postId === postId)
            .map(comment => {
                const user = getUserById(comment.userId);
                return {
                    ...comment,
                    user: user
                };
            });
    }

    // Share/Retweet function
    function sharePost(postId, userId) {
        const originalPost = database.posts.find(p => p.id === postId);
        if (originalPost) {
            const newPost = {
                id: database.posts.length > 0 ? Math.max(...database.posts.map(p => p.id)) + 1 : 1,
                userId,
                content: originalPost.content,
                timestamp: "Just now",
                media: originalPost.media,
                likes: 0,
                comments: 0,
                retweets: 0,
                originalPostId: originalPost.id
            };
            
            database.posts.unshift(newPost);
            originalPost.retweets += 1;
            
            if (originalPost.userId !== userId) {
                addNotification(
                    originalPost.userId,
                    "retweet",
                    userId,
                    "retweeted your post",
                    "Just now"
                );
            }
            
            const user = getUserById(userId);
            if (user) {
                user.posts.push(newPost.id);
            }
            
            saveToStorage();
            return newPost;
        }
        return null;
    }

    // Get user's posts
    function getUserPosts(userId) {
        return database.posts
            .filter(post => post.userId === userId)
            .sort((a, b) => b.id - a.id);
    }

    // Send message
    function sendMessage(fromUserId, toUserId, content) {
        if (!database.messages) {
            database.messages = [];
        }
        
        const newMessage = {
            id: database.messages.length > 0 ? Math.max(...database.messages.map(m => m.id)) + 1 : 1,
            fromUserId,
            toUserId,
            content,
            timestamp: "Just now",
            read: false
        };
        
        database.messages.push(newMessage);
        saveToStorage();
        return newMessage;
    }

    // Get messages for user
    function getMessagesForUser(userId) {
        if (!database.messages) {
            database.messages = [];
        }
        return database.messages
            .filter(m => m.fromUserId === userId || m.toUserId === userId)
            .sort((a, b) => b.id - a.id);
    }

    // Get conversation between two users
    function getConversation(userId, otherUserId) {
        if (!database.messages) {
            database.messages = [];
        }
        return database.messages
            .filter(m => 
                (m.fromUserId === userId && m.toUserId === otherUserId) ||
                (m.fromUserId === otherUserId && m.toUserId === userId)
            )
            .sort((a, b) => a.id - b.id);
    }

    // Get conversations list
    function getConversationsList(userId) {
        if (!database.messages) {
            database.messages = [];
        }
        
        const userMessages = database.messages.filter(m => 
            m.fromUserId === userId || m.toUserId === userId
        );
        
        const conversationUsers = new Set();
        userMessages.forEach(m => {
            if (m.fromUserId !== userId) conversationUsers.add(m.fromUserId);
            if (m.toUserId !== userId) conversationUsers.add(m.toUserId);
        });
        
        return Array.from(conversationUsers).map(uid => {
            const user = getUserById(uid);
            const lastMessage = database.messages
                .filter(m => 
                    (m.fromUserId === uid && m.toUserId === userId) ||
                    (m.fromUserId === userId && m.toUserId === uid)
                )
                .sort((a, b) => b.id - a.id)[0];
            return {
                user,
                lastMessage
            };
        });
    }

    return {
        authenticateUser,
        checkUserExists,
        createUser,
        getUserById,
        getAllUsers,
        searchUsers,
        followUser,
        unfollowUser,
        createPost,
        getPostsForUser,
        addNotification,
        getNotificationsForUser,
        likePost,
        unlikePost,
        commentOnPost,
        getCommentsForPost,
        sharePost,
        getUserPosts,
        sendMessage,
        getMessagesForUser,
        getConversation,
        getConversationsList
    };
})();
