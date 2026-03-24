import { User } from './user.model';

export interface Todo {
  id?: number;
  title: string;
  completed: boolean;
  user: User;
}
