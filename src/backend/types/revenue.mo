import Common "common";

module {
  public type RevenueEntry = {
    id : Common.RevenueId;
    date : Common.Timestamp;
    customerName : Text;
    amount : Nat; // in cents
  };

  public type DailyTotal = {
    date : Common.Timestamp; // start of day timestamp
    total : Nat;
  };

  public type RevenueSummary = {
    today : Nat;
    thisWeek : Nat;
    thisMonth : Nat;
  };
};
