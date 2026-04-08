import List "mo:core/List";
import Time "mo:core/Time";
import UserLib "../lib/users";
import UserTypes "../types/users";
import RevenueLib "../lib/revenue";
import RevenueTypes "../types/revenue";
import MetricsTypes "../types/metrics";

mixin (
  users : List.List<UserTypes.User>,
  revenueEntries : List.List<RevenueTypes.RevenueEntry>,
) {
  public query func getBusinessMetrics() : async MetricsTypes.BusinessMetrics {
    let now = Time.now();
    let weekAgo = now - 7 * 86_400_000_000_000;

    let totalUsers = users.size();
    let activeUsers = UserLib.countActive(users);
    let newUsersThisWeek = UserLib.countNewSince(users, weekAgo);
    let churnRate = UserLib.churnRate(users);
    let averageOrderValue = RevenueLib.averageOrderValue(revenueEntries);
    let rawTrend = UserLib.dailyAcquisition(users, now, 30);
    let userAcquisitionTrend : [MetricsTypes.DailyAcquisition] = rawTrend.map<{ date : Int; newUsers : Nat }, MetricsTypes.DailyAcquisition>(
      func(d) { { date = d.date; newUsers = d.newUsers } }
    );

    {
      totalUsers;
      activeUsers;
      newUsersThisWeek;
      churnRate;
      averageOrderValue;
      userAcquisitionTrend;
    };
  };
};
