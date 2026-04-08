import List "mo:core/List";
import Time "mo:core/Time";
import RevenueLib "../lib/revenue";
import RevenueTypes "../types/revenue";

mixin (
  revenueEntries : List.List<RevenueTypes.RevenueEntry>,
  nextRevenueId : { var value : Nat },
) {
  public func addRevenueEntry(
    customerName : Text,
    amount : Nat,
    date : Int,
  ) : async RevenueTypes.RevenueEntry {
    let entry = RevenueLib.addEntry(revenueEntries, nextRevenueId.value, customerName, amount, date);
    nextRevenueId.value += 1;
    entry;
  };

  public query func getRevenueSummary() : async RevenueTypes.RevenueSummary {
    RevenueLib.getSummary(revenueEntries, Time.now());
  };

  public query func getDailyRevenueTotals() : async [RevenueTypes.DailyTotal] {
    RevenueLib.getDailyTotals(revenueEntries, Time.now(), 30);
  };

  public query func getTopTransactions() : async [RevenueTypes.RevenueEntry] {
    RevenueLib.getTopTransactions(revenueEntries, 10);
  };
};
