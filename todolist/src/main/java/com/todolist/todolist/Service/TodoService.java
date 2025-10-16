package com.todolist.todolist.Service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.todolist.todolist.Model.Todo;
import com.todolist.todolist.Repository.TodoRepository;

@Service
public class TodoService {
    private final TodoRepository repository;

    public TodoService(TodoRepository repository) {
        this.repository = repository;
    }

    public List<Todo> getAllTodos() {
        return repository.findAll();
    }

    public Todo getTodoById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Todo not found with id: " + id));
    }

    public void deleteTodoById(Long id) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Todo not found with id: " + id);
        }   
        repository.deleteById(id);
    }

    public Todo updateTodo(Long id, Todo todo) {
        if (!repository.existsById(id)) {
            throw new RuntimeException("Todo not found with id: " + id);
        }
        todo.setId(id);
        return repository.save(todo);
    }

    public Todo addTodo(Todo todo) {
        return repository.save(todo);
    }


    
}

