@client
Feature: What's new content
  Updates are written by hand in src/content/announcements.ts. These scenarios
  pin how an entry's body, the label filter in the URL and the banner window
  behave, and check that the published content is well formed.

  Scenario: The published content is well formed
    Then every published update has a unique id, a valid date, a known label, a title and a body
    And every banner end date is a valid date on or after its update's date

  Scenario: Updates sort newest first
    Given updates dated "2026-10-01", "2026-12-01" and "2026-11-01"
    Then they sort as "2026-12-01", "2026-11-01", "2026-10-01"

  Scenario: A body splits into paragraphs and bulleted lists
    When the body "Intro line.\n\n- One\n- Two\n\nClosing line." is parsed
    Then it has blocks "paragraph, list, paragraph"
    And the list has 2 items

  Scenario: A list needn't be set off by blank lines
    When the body "With it you can:\n- One\n- Two\nThat's all." is parsed
    Then it has blocks "paragraph, list, paragraph"
    And the list has 2 items

  Scenario: Links in a body keep their text and target
    When the body "See the [map](/map) or [USGS](https://usgs.gov)." is parsed
    Then the first paragraph links "map" to "/map"
    And the first paragraph links "USGS" to "https://usgs.gov"
    And its plain text is "See the map or USGS."

  Scenario Outline: The tags URL param keeps only known labels
    Then the tags param "<raw>" validates to "<tags>"

    Examples:
      | raw                  | tags          |
      | data                 | data          |
      | data,fix             | data,fix      |
      | data,bogus           | data          |
      | toString,constructor |               |
      | fix,fix              | fix           |
      |                      |               |

  Scenario Outline: A banner shows through its end date
    Given an update with a banner until "2026-12-15"
    Then on "<today>" the banner is <state>

    Examples:
      | today      | state  |
      | 2026-12-01 | shown  |
      | 2026-12-15 | shown  |
      | 2026-12-16 | hidden |

  Scenario: A banner doesn't start before its update's date
    Given an update dated "2026-11-01" with a banner until "2027-01-31"
    And an update dated "2027-01-12" with a banner until "2027-01-26"
    Then on "2026-12-07" the banner is the update dated "2026-11-01"
    And on "2027-01-12" the banner is the update dated "2027-01-12"

  Scenario: Updates are marked unread by id, not by date
    Given updates "a" and "b" dated "2026-12-07"
    And the visitor has seen "a"
    Then the unseen updates are "b"

  Scenario: The newest banner wins
    Given an update dated "2026-11-01" with a banner until "2027-01-31"
    And an update dated "2026-12-01" with a banner until "2027-01-31"
    Then on "2026-12-10" the banner is the update dated "2026-12-01"
