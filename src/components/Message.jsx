import React from 'react'

const Message = ({ message, currentUser }) => {
    return (
        <div
            key={message._id}
            className={`flex ${message.senderId === currentUser.id ? 'justify-end' : 'items-start'}`}
        >
            {message.senderId !== currentUser.id && (
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
            )}

            <div
                className={`mx-2 px-4 py-2 rounded-lg max-w-xs sm:max-w-md break-words ${message.senderId === currentUser.id
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-800'
                    }`}
            >
                {message.message}
                <div className={`text-xs mt-1 ${message.senderId === currentUser.id ? 'text-blue-100' : 'text-gray-500'
                    }`}>
                    {new Date(message.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>

            {message.senderId === currentUser.id && (
                <div className="w-8 h-8 bg-blue-300 rounded-full"></div>
            )}
        </div>
    )
}

export default Message