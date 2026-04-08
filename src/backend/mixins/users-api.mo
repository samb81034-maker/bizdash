import List "mo:core/List";
import Time "mo:core/Time";
import UserLib "../lib/users";
import UserTypes "../types/users";
import Common "../types/common";

mixin (
  users : List.List<UserTypes.User>,
  nextUserId : { var value : Nat },
) {
  public func createUser(
    name : Text,
    email : Text,
  ) : async UserTypes.User {
    let user = UserLib.createUser(users, nextUserId.value, name, email, Time.now());
    nextUserId.value += 1;
    user;
  };

  public query func getUser(id : Common.UserId) : async ?UserTypes.User {
    UserLib.getUser(users, id);
  };

  public func updateUser(
    id : Common.UserId,
    name : Text,
    email : Text,
    status : UserTypes.UserStatus,
  ) : async Bool {
    UserLib.updateUser(users, id, name, email, status);
  };

  public func deleteUser(id : Common.UserId) : async Bool {
    UserLib.deleteUser(users, id);
  };

  public query func listUsers(
    offset : Nat,
    limit : Nat,
    filterStatus : ?UserTypes.UserStatus,
    search : ?Text,
  ) : async UserTypes.PaginatedUsers {
    UserLib.listUsers(users, { status = filterStatus; search = search }, offset, limit);
  };

  public func recordUserLogin(id : Common.UserId) : async Bool {
    UserLib.recordLogin(users, id, Time.now());
  };
};
