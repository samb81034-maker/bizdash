import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Order "mo:core/Order";
import Types "../types/revenue";
import Common "../types/common";

module {
  // One day in nanoseconds
  let DAY_NS : Int = 86_400_000_000_000;

  // Truncate a nanosecond timestamp to start-of-day
  func startOfDay(ts : Int) : Int {
    ts - Int.rem(ts, DAY_NS);
  };

  public func addEntry(
    entries : List.List<Types.RevenueEntry>,
    nextId : Nat,
    customerName : Text,
    amount : Nat,
    date : Common.Timestamp,
  ) : Types.RevenueEntry {
    let entry : Types.RevenueEntry = {
      id = nextId;
      date = date;
      customerName = customerName;
      amount = amount;
    };
    entries.add(entry);
    entry;
  };

  public func getSummary(
    entries : List.List<Types.RevenueEntry>,
    now : Common.Timestamp,
  ) : Types.RevenueSummary {
    let todayStart = startOfDay(now);
    let weekStart = now - 7 * DAY_NS;
    let monthStart = now - 30 * DAY_NS;

    var today : Nat = 0;
    var thisWeek : Nat = 0;
    var thisMonth : Nat = 0;

    entries.forEach(func(e) {
      let d = startOfDay(e.date);
      if (d >= todayStart) { today += e.amount };
      if (e.date >= weekStart) { thisWeek += e.amount };
      if (e.date >= monthStart) { thisMonth += e.amount };
    });

    { today; thisWeek; thisMonth };
  };

  public func getDailyTotals(
    entries : List.List<Types.RevenueEntry>,
    now : Common.Timestamp,
    days : Nat,
  ) : [Types.DailyTotal] {
    // Build a map: dayIndex -> total (index 0 = oldest, days-1 = today)
    let todayStart = startOfDay(now);
    let windowStart = todayStart - Int.fromNat(days - 1) * DAY_NS;

    // Use a mutable array indexed by day offset from windowStart
    let totals = Array.tabulate(days, func(_) = 0);
    let varTotals = totals.toVarArray<Nat>();

    entries.forEach(func(e) {
      let dayStart = startOfDay(e.date);
      let offset = (dayStart - windowStart) / DAY_NS;
      if (offset >= 0 and offset.toNat() < days) {
        let idx = offset.toNat();
        varTotals[idx] += e.amount;
      };
    });

    Array.tabulate<Types.DailyTotal>(days, func(i) {
      {
        date = windowStart + Int.fromNat(i) * DAY_NS;
        total = varTotals[i];
      };
    });
  };

  public func getTopTransactions(
    entries : List.List<Types.RevenueEntry>,
    limit : Nat,
  ) : [Types.RevenueEntry] {
    let sorted = entries.toArray().sort(func(a : Types.RevenueEntry, b : Types.RevenueEntry) : Order.Order {
      if (a.amount > b.amount) #less
      else if (a.amount < b.amount) #greater
      else #equal
    });
    if (sorted.size() <= limit) sorted
    else sorted.sliceToArray(0, limit);
  };

  public func averageOrderValue(
    entries : List.List<Types.RevenueEntry>,
  ) : Nat {
    let count = entries.size();
    if (count == 0) return 0;
    let total = entries.foldLeft(0, func(acc, e) = acc + e.amount);
    total / count;
  };
};
