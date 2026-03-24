import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Todo } from './models/todo.model';
import { User } from './models/user.model';
import { TodoService } from './services/todo.service';
import { UserService } from './services/user.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  private readonly userService = inject(UserService);
  private readonly todoService = inject(TodoService);

  users: User[] = [];
  todos: Todo[] = [];

  userForm: User = {
    username: '',
    email: ''
  };

  todoForm = {
    title: '',
    completed: false,
    userId: null as number | null
  };

  editingUserId: number | null = null;
  editingTodoId: number | null = null;

  loading = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.refreshData();
  }

  refreshData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.userService.getUsers().subscribe({
      next: (users) => {
        this.users = users;

        this.todoService.getTodos().subscribe({
          next: (todos) => {
            this.todos = todos;
            this.loading = false;
          },
          error: () => this.handleError('Impossible de charger les todos.')
        });
      },
      error: () => this.handleError('Impossible de charger les utilisateurs.')
    });
  }

  submitUser(): void {
    if (!this.userForm.username.trim() || !this.userForm.email.trim()) {
      this.errorMessage = 'Le nom utilisateur et l email sont obligatoires.';
      this.successMessage = '';
      return;
    }

    this.errorMessage = '';
    const action = this.editingUserId === null
      ? this.userService.createUser(this.userForm)
      : this.userService.updateUser(this.editingUserId, this.userForm);

    action.subscribe({
      next: () => {
        this.successMessage = this.editingUserId === null
          ? 'Utilisateur cree avec succes.'
          : 'Utilisateur mis a jour avec succes.';
        this.resetUserForm();
        this.refreshData();
      },
      error: () => this.handleError('Impossible d enregistrer cet utilisateur.')
    });
  }

  editUser(user: User): void {
    this.editingUserId = user.id ?? null;
    this.userForm = {
      username: user.username,
      email: user.email
    };
    this.successMessage = '';
    this.errorMessage = '';
  }

  deleteUser(id: number | undefined): void {
    if (id === undefined) {
      return;
    }

    this.userService.deleteUser(id).subscribe({
      next: () => {
        if (this.todoForm.userId === id) {
          this.todoForm.userId = null;
        }
        this.successMessage = 'Utilisateur supprime avec succes.';
        this.errorMessage = '';
        this.resetUserForm();
        this.refreshData();
      },
      error: () => this.handleError('Suppression impossible. Verifie si cet utilisateur est encore lie a des todos.')
    });
  }

  submitTodo(): void {
    if (!this.todoForm.title.trim() || this.todoForm.userId === null) {
      this.errorMessage = 'Le titre et l utilisateur du todo sont obligatoires.';
      this.successMessage = '';
      return;
    }

    const selectedUser = this.users.find((user) => user.id === this.todoForm.userId);
    if (!selectedUser) {
      this.handleError('Utilisateur introuvable pour ce todo.');
      return;
    }

    const payload: Todo = {
      title: this.todoForm.title,
      completed: this.todoForm.completed,
      user: {
        id: selectedUser.id,
        username: selectedUser.username,
        email: selectedUser.email
      }
    };

    const action = this.editingTodoId === null
      ? this.todoService.createTodo(payload)
      : this.todoService.updateTodo(this.editingTodoId, payload);

    action.subscribe({
      next: () => {
        this.successMessage = this.editingTodoId === null
          ? 'Todo cree avec succes.'
          : 'Todo mis a jour avec succes.';
        this.errorMessage = '';
        this.resetTodoForm();
        this.refreshData();
      },
      error: () => this.handleError('Impossible d enregistrer ce todo.')
    });
  }

  editTodo(todo: Todo): void {
    this.editingTodoId = todo.id ?? null;
    this.todoForm = {
      title: todo.title,
      completed: todo.completed,
      userId: todo.user?.id ?? null
    };
    this.successMessage = '';
    this.errorMessage = '';
  }

  toggleTodo(todo: Todo): void {
    if (todo.id === undefined) {
      return;
    }

    const payload: Todo = {
      ...todo,
      completed: !todo.completed
    };

    this.todoService.updateTodo(todo.id, payload).subscribe({
      next: () => {
        this.successMessage = 'Etat du todo mis a jour.';
        this.errorMessage = '';
        this.refreshData();
      },
      error: () => this.handleError('Impossible de mettre a jour ce todo.')
    });
  }

  deleteTodo(id: number | undefined): void {
    if (id === undefined) {
      return;
    }

    this.todoService.deleteTodo(id).subscribe({
      next: () => {
        this.successMessage = 'Todo supprime avec succes.';
        this.errorMessage = '';
        this.resetTodoForm();
        this.refreshData();
      },
      error: () => this.handleError('Impossible de supprimer ce todo.')
    });
  }

  resetUserForm(): void {
    this.editingUserId = null;
    this.userForm = {
      username: '',
      email: ''
    };
  }

  resetTodoForm(): void {
    this.editingTodoId = null;
    this.todoForm = {
      title: '',
      completed: false,
      userId: null
    };
  }

  private handleError(message: string): void {
    this.errorMessage = message;
    this.successMessage = '';
    this.loading = false;
  }
}
