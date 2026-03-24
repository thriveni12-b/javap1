package com.example.demo;

import java.util.List;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin
public class TodoController {

    private final TodoRepository repo;

    public TodoController(TodoRepository repo) {
        this.repo = repo;
    }

    @GetMapping("/todos")
    public List<Todo> getAll() {
        return repo.findAll();
    }

    @PostMapping("/todos")
    public Todo addTodo(@RequestBody Todo todo) {
        return repo.save(todo);
    }

    @DeleteMapping("/todos/{id}")
    public void delete(@PathVariable Long id) {
        repo.deleteById(id);
    }

    @PatchMapping("/todos/{id}/toggle")
    public Todo toggle(@PathVariable Long id) {
        Todo t = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Todo not found"));
        t.setCompleted(!t.isCompleted());
        return repo.save(t);
    }

    @PutMapping("/todos/{id}")
    public Todo update(@PathVariable Long id, @RequestBody Todo updated) {
        Todo t = repo.findById(id).orElseThrow(() -> new IllegalArgumentException("Todo not found"));
        t.setTask(updated.getTask());
        t.setPriority(updated.getPriority());
        t.setDueDate(updated.getDueDate());
        return repo.save(t);
    }
}
