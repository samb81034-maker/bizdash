import List "mo:core/List";
import RevenueTypes "types/revenue";
import UserTypes "types/users";
import RevenueApi "mixins/revenue-api";
import UsersApi "mixins/users-api";
import MetricsApi "mixins/metrics-api";

actor {
  let revenueEntries = List.empty<RevenueTypes.RevenueEntry>();
  let nextRevenueId = { var value : Nat = 0 };

  let users = List.empty<UserTypes.User>();
  let nextUserId = { var value : Nat = 0 };

  // ── Sample data seed ────────────────────────────────────────────────────────
  // Base timestamp: 2026-04-08T00:00:00Z in nanoseconds
  let BASE_TS : Int = 1_744_070_400_000_000_000;
  let DAY_NS  : Int = 86_400_000_000_000;

  // 20 sample users — mix of active/inactive, spread over 30 days
  let sampleUsers : [(Text, Text, UserTypes.UserStatus, Int, ?Int)] = [
    ("Alice Johnson",   "alice@acme.com",      #active,   -28, ?(-1)),
    ("Bob Martinez",    "bob@techcorp.com",     #active,   -27, ?(-2)),
    ("Carol White",     "carol@startup.io",     #inactive, -26, null),
    ("David Lee",       "david@enterprise.com", #active,   -25, ?(-3)),
    ("Eva Chen",        "eva@consulting.co",    #active,   -24, ?(-1)),
    ("Frank Wilson",    "frank@retail.com",     #inactive, -23, null),
    ("Grace Kim",       "grace@saas.dev",       #active,   -22, ?(-4)),
    ("Henry Brown",     "henry@fintech.io",     #active,   -21, ?(-1)),
    ("Iris Davis",      "iris@media.net",       #inactive, -20, null),
    ("James Taylor",    "james@logistics.com",  #active,   -18, ?(-2)),
    ("Karen Anderson",  "karen@health.co",      #active,   -16, ?(-1)),
    ("Luis Garcia",     "luis@ecommerce.io",    #active,   -14, ?(-3)),
    ("Mia Thomas",      "mia@cloud.com",        #inactive, -13, null),
    ("Nathan Harris",   "nathan@gaming.net",    #active,   -11, ?(-1)),
    ("Olivia Clark",    "olivia@design.co",     #active,    -9, ?(-2)),
    ("Paul Lewis",      "paul@analytics.com",   #active,    -7, ?(-1)),
    ("Quinn Walker",    "quinn@hr.io",          #inactive,  -6, null),
    ("Rachel Hall",     "rachel@iot.net",       #active,    -4, ?(-1)),
    ("Sam Allen",       "sam@blockchain.com",   #active,    -2, ?(-1)),
    ("Tina Young",      "tina@ai.co",           #active,     0, null),
  ];

  do {
    for ((name, email, status, joinOffset, loginOffset) in sampleUsers.values()) {
      let joinTs = BASE_TS + joinOffset * DAY_NS;
      let lastLogin : ?Int = switch (loginOffset) {
        case null null;
        case (?lo) ?(BASE_TS + lo * DAY_NS);
      };
      let user : UserTypes.User = {
        id = nextUserId.value;
        name = name;
        email = email;
        status = status;
        joinDate = joinTs;
        lastLogin = lastLogin;
      };
      users.add(user);
      nextUserId.value += 1;
    };
  };

  // 30+ sample revenue entries spanning last 30 days
  let sampleRevenue : [(Text, Nat, Int)] = [
    ("Acme Corp",          12500,  -1),
    ("TechCorp Inc",        8750,  -1),
    ("Startup IO",         15000,  -2),
    ("Enterprise Solutions",32000, -2),
    ("Consulting Co",       6500,  -3),
    ("Retail Plus",        22000,  -3),
    ("SaaS Dev Ltd",        9800,  -4),
    ("Fintech IO",         18500,  -4),
    ("Media Network",       4200,  -5),
    ("Logistics Corp",     27000,  -5),
    ("Health Co",          11000,  -6),
    ("Ecommerce IO",       35000,  -7),
    ("Cloud Computing",     7800,  -8),
    ("Gaming Net",         14200,  -8),
    ("Design Studio",       5500,  -9),
    ("Analytics Pro",      19000, -10),
    ("HR Solutions",        8300, -11),
    ("IoT Networks",       21500, -12),
    ("Blockchain Labs",    45000, -13),
    ("AI Technologies",    28000, -14),
    ("Acme Corp",          16000, -15),
    ("TechCorp Inc",        9200, -16),
    ("Enterprise Solutions",41000,-17),
    ("Retail Plus",        18700, -18),
    ("Fintech IO",         22300, -19),
    ("Health Co",          13500, -20),
    ("Ecommerce IO",       29000, -21),
    ("Analytics Pro",      17800, -22),
    ("Blockchain Labs",    38000, -23),
    ("AI Technologies",    31500, -24),
    ("Startup IO",         11200, -25),
    ("SaaS Dev Ltd",       14900, -26),
    ("Consulting Co",       7600, -27),
    ("Gaming Net",         19300, -28),
    ("Design Studio",       6100, -29),
  ];

  do {
    for ((customerName, amount, dayOffset) in sampleRevenue.values()) {
      let entryDate = BASE_TS + dayOffset * DAY_NS;
      let entry : RevenueTypes.RevenueEntry = {
        id = nextRevenueId.value;
        date = entryDate;
        customerName = customerName;
        amount = amount;
      };
      revenueEntries.add(entry);
      nextRevenueId.value += 1;
    };
  };
  // ── End seed ─────────────────────────────────────────────────────────────────

  include RevenueApi(revenueEntries, nextRevenueId);
  include UsersApi(users, nextUserId);
  include MetricsApi(users, revenueEntries);
};
