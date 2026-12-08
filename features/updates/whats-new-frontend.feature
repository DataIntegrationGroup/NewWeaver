@frontend
Feature: What's new
  Weaver posts announcements and changelog entries on a What's new page. A
  megaphone button in the header previews the newest ones, and an update can
  also run as a dismissible banner above the navigation for a set window.

  @smoke
  Scenario: The megaphone previews the newest updates
    Given the user opens the home page
    When the user opens the What's new menu
    Then the menu lists the newest updates, at most 3
    When the user follows "See all updates"
    Then the What's new page is shown

  Scenario: Opening the menu marks updates as seen
    Given the user opens the home page
    Then the What's new button shows an unread marker
    When the user opens the What's new menu
    Then the What's new button shows no unread marker
    When the user reloads this page
    Then the What's new button shows no unread marker

  Scenario: The page lists every update, newest first
    Given the user opens the What's new page
    Then the page lists every published update, newest first
    And each update shows its date, label, title and body
    And the page title contains "What's new"

  Scenario: Filter updates by label
    Given the user opens the What's new page
    When the user checks the label of the newest update
    Then the URL has that label in "tags"
    And only updates with that label are listed
    When the user clears the label filter
    Then the page lists every published update, newest first

  Scenario: Unknown labels in a shared link are ignored
    Given the user opens "/updates?tags=bogus"
    Then the page lists every published update, newest first

  Scenario: A label with no updates shows an empty state
    Given the user opens What's new filtered to a label with no updates
    Then the page says no updates match
    When the user chooses to show all updates
    Then the page lists every published update, newest first

  @banner
  Scenario: The banner links to its update and stays dismissed
    Given today is within the newest banner's window
    And the user opens the home page
    Then the announcement banner shows that update's title
    When the user follows the banner's "Read more" link
    Then the What's new page is shown
    When the user dismisses the announcement banner
    And the user reloads this page
    Then no announcement banner is shown

  @banner
  Scenario: The banner ends after its window
    Given today is after every banner window
    And the user opens the home page
    Then no announcement banner is shown
