package com.todolist.todolist.Repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.todolist.todolist.Model.User;

public interface UserRepository extends JpaRepository<User, Long> {
}

