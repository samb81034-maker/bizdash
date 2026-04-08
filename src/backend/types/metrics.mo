module {
  public type DailyAcquisition = {
    date : Int; // start of day timestamp
    newUsers : Nat;
  };

  public type BusinessMetrics = {
    totalUsers : Nat;
    activeUsers : Nat;
    newUsersThisWeek : Nat;
    churnRate : Float; // percentage 0.0 - 100.0
    averageOrderValue : Nat; // in cents
    userAcquisitionTrend : [DailyAcquisition]; // last 30 days
  };
};
