import React from 'react';
import Navigation from '../components/Navigation';
import UserManagement from '../components/UserManagement';
import './Users.css';

const Users = () => {
    return (
        <div className="users-page">
            <Navigation />
            <UserManagement />
        </div>
    );
};

export default Users;