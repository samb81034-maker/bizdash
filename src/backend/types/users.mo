import Common "common";

module {
  public type UserStatus = { #active; #inactive };

  public type User = {
    id : Common.UserId;
    name : Text;
    email : Text;
    status : UserStatus;
    joinDate : Common.Timestamp;
    lastLogin : ?Common.Timestamp;
  };

  public type UserFilter = {
    status : ?UserStatus;
    search : ?Text; // matches name or email
  };

  public type PaginatedUsers = {
    users : [User];
    total : Nat;
    offset : Nat;
    limit : Nat;
  };
};
