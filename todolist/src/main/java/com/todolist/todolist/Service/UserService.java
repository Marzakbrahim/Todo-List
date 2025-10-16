package com.todolist.todolist.Service;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.todolist.todolist.Model.User;
import com.todolist.todolist.Repository.UserRepository;

@Service
public class UserService {
    private final UserRepository repository;

    public UserService(UserRepository repository) {
        this.repository = repository;
    }

    public List<User> getAllUsers() {
        return repository.findAll();
    }

    public User getUserById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
    }   

    public User addUser(User user) {
        return repository.save(user);
    }   

    public User updateUser(Long id, User user) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("User not found with id: " + id);
        }   
        user.setId(id);
        return repository.save(user);
    }

    public void deleteUserById(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("User not found with id: " + id);
        }
        repository.deleteById(id);
    }
    public Optional<User> findByEmail(String email) {
        return repository.findAll().stream()
                .filter(user -> user.getEmail().equals(email))
                .findFirst();
    }
    public Optional<User> findByUsername(String username) {
        return repository.findAll().stream()
                .filter(user -> user.getUsername().equals(username))
                .findFirst();
    }
    
}