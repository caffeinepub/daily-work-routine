import Map "mo:core/Map";
import List "mo:core/List";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  public type Routine = {
    id : Nat;
    name : Text;
    timeOfDay : Text;
    isActive : Bool;
  };

  public type StudyTarget = {
    dailyHours : Nat;
    focusSubjects : [Text];
  };

  public type StudySession = {
    id : Nat;
    startTime : Time.Time;
    endTime : Time.Time;
    subject : Text;
    title : Text;
  };

  public type Task = {
    id : Nat;
    title : Text;
    completed : Bool;
    subject : Text;
    due : ?Time.Time;
  };

  public type WeeklyProgress = {
    sessionsPerDay : [(Time.Time, Nat)];
    hoursPerDay : [(Time.Time, Nat)];
  };

  public type RoutineCompletion = {
    routineId : Nat;
    date : Text;
  };

  public type UserData = {
    studyTarget : ?StudyTarget;
    studySessions : Map.Map<Nat, StudySession>;
    tasks : Map.Map<Nat, Task>;
    currentStreak : Nat;
    routines : Map.Map<Nat, Routine>;
    routineCompletions : Map.Map<Text, [Nat]>;
  };

  public type UserProfile = {
    name : Text;
  };

  let allUserData = Map.empty<Principal, UserData>();
  let weeklyProgressCache = Map.empty<Principal, WeeklyProgress>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ID counters
  var nextTaskId : Nat = 0;
  var nextStudySessionId : Nat = 0;
  var nextRoutineId : Nat = 0;

  func getOrCreateUserData(caller : Principal) : UserData {
    switch (allUserData.get(caller)) {
      case (null) {
        let newUserData : UserData = {
          studyTarget = null;
          studySessions = Map.empty<Nat, StudySession>();
          tasks = Map.empty<Nat, Task>();
          currentStreak = 0;
          routines = Map.empty<Nat, Routine>();
          routineCompletions = Map.empty<Text, [Nat]>();
        };
        allUserData.add(caller, newUserData);
        newUserData;
      };
      case (?userData) { userData };
    };
  };

  // Routines
  public shared ({ caller }) func createRoutine(name : Text, timeOfDay : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create routines");
    };

    let routine : Routine = {
      id = nextRoutineId;
      name;
      timeOfDay;
      isActive = true;
    };

    nextRoutineId += 1;

    let userData = getOrCreateUserData(caller);
    let updatedRoutines = userData.routines.clone();
    updatedRoutines.add(routine.id, routine);
    let updatedUserData = {
      userData with
      routines = updatedRoutines;
    };
    allUserData.add(caller, updatedUserData);
    routine.id;
  };

  public shared ({ caller }) func deleteRoutine(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete routines");
    };

    let userData = getOrCreateUserData(caller);
    switch (userData.routines.get(id)) {
      case (null) { Runtime.trap("Routine not found") };
      case (?_) {
        let updatedRoutines = userData.routines.clone();
        updatedRoutines.remove(id);
        let updatedUserData = {
          userData with
          routines = updatedRoutines;
        };
        allUserData.add(caller, updatedUserData);
      };
    };
  };

  public query ({ caller }) func getRoutines() : async [Routine] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view routines");
    };

    getOrCreateUserData(caller).routines.values().toArray();
  };

  public shared ({ caller }) func markRoutineComplete(routineId : Nat, date : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete routines");
    };

    let userData = getOrCreateUserData(caller);

    switch (userData.routines.get(routineId)) {
      case (null) { Runtime.trap("Routine not found") };
      case (?_) {
        let updatedCompletions = userData.routineCompletions.clone();
        switch (updatedCompletions.get(date)) {
          case (null) {
            updatedCompletions.add(date, [routineId]);
          };
          case (?routines) {
            updatedCompletions.add(date, routines.concat([routineId]));
          };
        };
        let updatedUserData = {
          userData with
          routineCompletions = updatedCompletions;
        };
        allUserData.add(caller, updatedUserData);
      };
    };
  };

  public query ({ caller }) func getRoutineCompletions(date : Text) : async [Nat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view routine completions");
    };

    switch (getOrCreateUserData(caller).routineCompletions.get(date)) {
      case (null) { [] };
      case (?completions) { completions };
    };
  };

  // User Profile functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Study Target functions
  public shared ({ caller }) func setStudyTarget(target : StudyTarget) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can set study targets");
    };

    let userData = getOrCreateUserData(caller);
    let updatedUserData = {
      userData with
      studyTarget = ?target;
    };
    allUserData.add(caller, updatedUserData);
  };

  // Task management functions
  public shared ({ caller }) func createTask(title : Text, subject : Text, due : ?Time.Time) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create tasks");
    };

    let task : Task = {
      id = nextTaskId;
      title;
      completed = false;
      subject;
      due;
    };

    nextTaskId += 1;

    let userData = getOrCreateUserData(caller);
    let updatedTasks = userData.tasks.clone();
    updatedTasks.add(task.id, task);
    let updatedUserData = {
      userData with
      tasks = updatedTasks;
    };
    allUserData.add(caller, updatedUserData);
    task.id;
  };

  public shared ({ caller }) func completeTask(taskId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can complete tasks");
    };

    let userData = getOrCreateUserData(caller);
    switch (userData.tasks.get(taskId)) {
      case (null) { Runtime.trap("Task not found") };
      case (?task) {
        let updatedTask = {
          task with
          completed = true;
        };
        let updatedTasks = userData.tasks.clone();
        updatedTasks.add(taskId, updatedTask);
        let updatedUserData = {
          userData with
          tasks = updatedTasks;
        };
        allUserData.add(caller, updatedUserData);
      };
    };
  };

  public shared ({ caller }) func deleteTask(taskId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete tasks");
    };

    let userData = getOrCreateUserData(caller);
    switch (userData.tasks.get(taskId)) {
      case (null) { Runtime.trap("Task not found") };
      case (?_) {
        let updatedTasks = userData.tasks.clone();
        updatedTasks.remove(taskId);
        let updatedUserData = {
          userData with
          tasks = updatedTasks;
        };
        allUserData.add(caller, updatedUserData);
      };
    };
  };

  // Study Session functions
  public shared ({ caller }) func logStudySession(startTime : Time.Time, endTime : Time.Time, subject : Text, title : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can log study sessions");
    };

    let studySession : StudySession = {
      id = nextStudySessionId;
      startTime;
      endTime;
      subject;
      title;
    };

    nextStudySessionId += 1;

    let userData = getOrCreateUserData(caller);
    let updatedSessions = userData.studySessions.clone();
    updatedSessions.add(studySession.id, studySession);
    let updatedUserData = {
      userData with
      studySessions = updatedSessions;
    };
    allUserData.add(caller, updatedUserData);
    studySession.id;
  };

  // Track current study streak (consecutive days with completed sessions)
  public query ({ caller }) func getCurrentStreak() : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their streak");
    };

    let userData = getOrCreateUserData(caller);
    userData.currentStreak;
  };

  // View weekly progress (sessions and hours per day for the past 7 days)
  public query ({ caller }) func getWeeklyProgress() : async ?WeeklyProgress {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their progress");
    };

    weeklyProgressCache.get(caller);
  };

  // Calculate weekly progress
  public shared ({ caller }) func calculateWeeklyProgress() : async WeeklyProgress {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can calculate their progress");
    };

    let userData = getOrCreateUserData(caller);
    let today = Time.now();

    // Get unique sessions for each day
    let sessionsPerDayList = List.empty<(Time.Time, Nat)>();
    let uniqueDays = Map.empty<Time.Time, Nat>();

    for ((_, session) in userData.studySessions.entries()) {
      let dayStart = session.startTime / (24 * 60 * 60 * 1000000000);

      switch (uniqueDays.get(dayStart)) {
        case (null) {
          uniqueDays.add(dayStart, 1);
        };
        case (?count) {
          uniqueDays.add(dayStart, count + 1);
        };
      };
    };

    // Filter days with number of sessions
    var daysAgo = 0;
    while (daysAgo < 7) {
      let dayTimestamp = (today - (daysAgo * 24 * 60 * 60 * 1000000000)) / (24 * 60 * 60 * 1000000000);
      switch (uniqueDays.get(dayTimestamp)) {
        case (?count) {
          sessionsPerDayList.add((dayTimestamp, count));
        };
        case (null) { () };
      };
      daysAgo += 1;
    };

    // Get hours per day
    let hoursPerDayList = List.empty<(Time.Time, Nat)>();
    let uniqueDayHours = Map.empty<Time.Time, Nat>();

    for ((_, session) in userData.studySessions.entries()) {
      let dayStart = session.startTime / (24 * 60 * 60 * 1000000000);
      let sessionHours : Nat = ((session.endTime - session.startTime) / 3600000000000).toNat();

      switch (uniqueDayHours.get(dayStart)) {
        case (null) {
          uniqueDayHours.add(dayStart, sessionHours);
        };
        case (?count) {
          uniqueDayHours.add(dayStart, count + sessionHours);
        };
      };
    };

    // Helper function to check if a day has sessions
    func hasSessionsForDay(day : Time.Time) : ?Nat {
      switch (uniqueDayHours.get(day)) {
        case (?hours) { ?hours };
        case (null) { null };
      };
    };

    // Filter days with actual sessions
    daysAgo := 0;
    while (daysAgo < 7) {
      let dayTimestamp = (today - (daysAgo * 24 * 60 * 60 * 1000000000)) / (24 * 60 * 60 * 1000000000);
      switch (hasSessionsForDay(dayTimestamp)) {
        case (?hours) {
          hoursPerDayList.add((dayTimestamp, hours));
        };
        case (null) { () };
      };
      daysAgo += 1;
    };

    let progress = {
      sessionsPerDay = sessionsPerDayList.reverse().toArray();
      hoursPerDay = hoursPerDayList.reverse().toArray();
    };

    weeklyProgressCache.add(caller, progress);
    progress;
  };
};
