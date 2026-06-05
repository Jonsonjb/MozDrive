/**
 * MozDrive.MZ Limiter Service
 * Enforces conversion barrier (Max 3 unique lessons and 3 unique exam simulators for anonymous users).
 */
export class LimiterService {
  private static STORAGE_LESSONS_KEY = 'mozdrive_accessed_lessons';
  private static STORAGE_EXAMS_KEY = 'mozdrive_accessed_exams';
  private static MAX_FREE_LIMIT = 3;

  /**
   * Retrieves array of accessed lesson IDs from localStorage.
   */
  public static getAccessedLessons(): number[] {
    try {
      const data = localStorage.getItem(this.STORAGE_LESSONS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Retrieves array of accessed exam IDs from localStorage.
   */
  public static getAccessedExams(): number[] {
    try {
      const data = localStorage.getItem(this.STORAGE_EXAMS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  /**
   * Checks if a lesson can be accessed.
   * If the user has already accessed this lesson, they can re-view it.
   * If not, they can only view it if they have accessed < 3 unique lessons.
   */
  public static canAccessLesson(lessonId: number, isAuthenticated: boolean, isPremium?: boolean): boolean {
    if (isAuthenticated || isPremium) return true;
    const list = this.getAccessedLessons();
    if (list.includes(lessonId)) return true;
    return list.length < this.MAX_FREE_LIMIT;
  }

  /**
   * Registers a lesson access under the anonymous user context.
   */
  public static trackLessonAccess(lessonId: number, isAuthenticated: boolean): void {
    if (isAuthenticated) return;
    const list = this.getAccessedLessons();
    if (!list.includes(lessonId)) {
      list.push(lessonId);
      localStorage.setItem(this.STORAGE_LESSONS_KEY, JSON.stringify(list));
    }
  }

  /**
   * Checks if an exam simulator can be accessed.
   */
  public static canAccessExam(examId: number, isAuthenticated: boolean, isPremium?: boolean): boolean {
    if (isAuthenticated || isPremium) return true;
    const list = this.getAccessedExams();
    if (list.includes(examId)) return true;
    return list.length < this.MAX_FREE_LIMIT;
  }

  /**
   * Registers an exam access under the anonymous user context.
   */
  public static trackExamAccess(examId: number, isAuthenticated: boolean): void {
    if (isAuthenticated) return;
    const list = this.getAccessedExams();
    if (!list.includes(examId)) {
      list.push(examId);
      localStorage.setItem(this.STORAGE_EXAMS_KEY, JSON.stringify(list));
    }
  }

  /**
   * Returns remaining free attempts for lessons.
   */
  public static getRemainingLessons(isAuthenticated: boolean, isPremium?: boolean): number {
    if (isAuthenticated || isPremium) return 999;
    return Math.max(0, this.MAX_FREE_LIMIT - this.getAccessedLessons().length);
  }

  /**
   * Returns remaining free attempts for exams.
   */
  public static getRemainingExams(isAuthenticated: boolean, isPremium?: boolean): number {
    if (isAuthenticated || isPremium) return 999;
    return Math.max(0, this.MAX_FREE_LIMIT - this.getAccessedExams().length);
  }

  /**
   * Resets counts (e.g. after user registration or log-out).
   */
  public static resetAccess(): void {
    localStorage.removeItem(this.STORAGE_LESSONS_KEY);
    localStorage.removeItem(this.STORAGE_EXAMS_KEY);
  }
}
