import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface WeeklyProgress {
    sessionsPerDay: Array<[Time, bigint]>;
    hoursPerDay: Array<[Time, bigint]>;
}
export interface StudyTarget {
    dailyHours: bigint;
    focusSubjects: Array<string>;
}
export interface UserProfile {
    name: string;
}
export interface Routine {
    id: bigint;
    name: string;
    isActive: boolean;
    timeOfDay: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    calculateWeeklyProgress(): Promise<WeeklyProgress>;
    completeTask(taskId: bigint): Promise<void>;
    createRoutine(name: string, timeOfDay: string): Promise<bigint>;
    createTask(title: string, subject: string, due: Time | null): Promise<bigint>;
    deleteRoutine(id: bigint): Promise<void>;
    deleteTask(taskId: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurrentStreak(): Promise<bigint>;
    getRoutineCompletions(date: string): Promise<Array<bigint>>;
    getRoutines(): Promise<Array<Routine>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWeeklyProgress(): Promise<WeeklyProgress | null>;
    isCallerAdmin(): Promise<boolean>;
    logStudySession(startTime: Time, endTime: Time, subject: string, title: string): Promise<bigint>;
    markRoutineComplete(routineId: bigint, date: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setStudyTarget(target: StudyTarget): Promise<void>;
}
