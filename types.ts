export type Priority = 'High' | 'Medium' | 'Low'
export const PRIORITIES: Priority[] = ['High', 'Medium', 'Low']
export const CATEGORIES = ['Work', 'Personal', 'Study', 'Health', 'Shopping', 'Other'] as const
export type Category = (typeof CATEGORIES)[number]
export interface Task {
  id: string; title: string; description: string; priority: Priority; category: Category
  due: string | null; tags: string[]; done: boolean; doneAt: string | null; createdAt: string
}
