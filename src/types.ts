export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  imageUrl: string;
  tags?: string[];
  link?: string;
  github?: string;
  createdAt?: any;
}

export interface User {
  uid: string;
  email: string;
  role: 'admin';
}

export interface Service {
  id: string;
  title: string;
  description: string;
  iconName: string;
}
