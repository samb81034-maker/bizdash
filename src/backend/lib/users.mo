import List "mo:core/List";
import Array "mo:core/Array";
import Int "mo:core/Int";
import Types "../types/users";
import Common "../types/common";

module {
  let DAY_NS : Int = 86_400_000_000_000;

  func startOfDay(ts : Int) : Int {
    ts - Int.rem(ts, DAY_NS);
  };

  func matchesFilter(user : Types.User, filter : Types.UserFilter) : Bool {
    let statusOk = switch (filter.status) {
      case null true;
      case (?s) user.status == s;
    };
    let searchOk = switch (filter.search) {
      case null true;
      case (?term) {
        let t = term.toLower();
        user.name.toLower().contains(#text t) or user.email.toLower().contains(#text t);
      };
    };
    statusOk and searchOk;
  };

  public func createUser(
    users : List.List<Types.User>,
    nextId : Nat,
    name : Text,
    email : Text,
    now : Common.Timestamp,
  ) : Types.User {
    let user : Types.User = {
      id = nextId;
      name = name;
      email = email;
      status = #active;
      joinDate = now;
      lastLogin = null;
    };
    users.add(user);
    user;
  };

  public func getUser(
    users : List.List<Types.User>,
    id : Common.UserId,
  ) : ?Types.User {
    users.find(func(u) { u.id == id });
  };

  public func updateUser(
    users : List.List<Types.User>,
    id : Common.UserId,
    name : Text,
    email : Text,
    status : Types.UserStatus,
  ) : Bool {
    var found = false;
    users.mapInPlace(func(u) {
      if (u.id == id) {
        found := true;
        { u with name = name; email = email; status = status };
      } else u;
    });
    found;
  };

  public func deleteUser(
    users : List.List<Types.User>,
    id : Common.UserId,
  ) : Bool {
    let sizeBefore = users.size();
    let filtered = users.filter(func(u) { u.id != id });
    users.clear();
    users.append(filtered);
    users.size() < sizeBefore;
  };

  public func listUsers(
    users : List.List<Types.User>,
    filter : Types.UserFilter,
    offset : Nat,
    limit : Nat,
  ) : Types.PaginatedUsers {
    let filtered = users.filter(func(u) { matchesFilter(u, filter) });
    let total = filtered.size();
    let arr = filtered.toArray();
    let start = if (offset >= total) total else offset;
    let end_ = if (start + limit > total) total else start + limit;
    let page = arr.sliceToArray(start, end_);
    { users = page; total; offset; limit };
  };

  public func recordLogin(
    users : List.List<Types.User>,
    id : Common.UserId,
    now : Common.Timestamp,
  ) : Bool {
    var found = false;
    users.mapInPlace(func(u) {
      if (u.id == id) {
        found := true;
        { u with lastLogin = ?now };
      } else u;
    });
    found;
  };

  public func countActive(users : List.List<Types.User>) : Nat {
    users.filter(func(u) { u.status == #active }).size();
  };

  public func countNewSince(
    users : List.List<Types.User>,
    since : Common.Timestamp,
  ) : Nat {
    users.filter(func(u) { u.joinDate >= since }).size();
  };

  public func dailyAcquisition(
    users : List.List<Types.User>,
    now : Common.Timestamp,
    days : Nat,
  ) : [{ date : Int; newUsers : Nat }] {
    let todayStart = startOfDay(now);
    let windowStart = todayStart - Int.fromNat(days - 1) * DAY_NS;

    let counts = Array.tabulate(days, func(_) = 0);
    let varCounts = counts.toVarArray<Nat>();

    users.forEach(func(u) {
      let dayStart = startOfDay(u.joinDate);
      let offset = (dayStart - windowStart) / DAY_NS;
      if (offset >= 0 and offset.toNat() < days) {
        varCounts[offset.toNat()] += 1;
      };
    });

    Array.tabulate<{ date : Int; newUsers : Nat }>(days, func(i) {
      {
        date = windowStart + Int.fromNat(i) * DAY_NS;
        newUsers = varCounts[i];
      };
    });
  };

  public func churnRate(users : List.List<Types.User>) : Float {
    let total = users.size();
    if (total == 0) return 0.0;
    let inactive = users.filter(func(u) { u.status == #inactive }).size();
    let inactiveFloat = inactive.toInt().toFloat();
    let totalFloat = total.toInt().toFloat();
    inactiveFloat / totalFloat * 100.0;
  };
};
