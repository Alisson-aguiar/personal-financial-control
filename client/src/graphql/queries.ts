import { gql } from '@apollo/client';

export const GET_TRANSACTIONS = gql`
  query GetTransactions {
    transactions {
      id
      description
      amount
      type
      category
      paymentMethod
      notes
      date
    }
  }
`;

export const GET_GOALS = gql`
  query GetGoals {
    goals {
      id
      name
      targetAmount
      currentAmount
      icon
      color
      deadline
      createdAt
    }
  }
`;

export const GET_TOTAL_INCOME = gql`
  query GetTotalIncome {
    totalIncome
  }
`;

export const GET_TOTAL_EXPENSES = gql`
  query GetTotalExpenses {
    totalExpenses
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
      id
      name
      email
      role
    }
  }
`;

export const GET_EXPENSES_BY_CATEGORY = gql`
  query GetExpensesByCategory {
    transactions {
      category
      amount
      type
    }
  }
`;

export const GET_INVESTMENTS = gql`
  query GetInvestments {
    investments {
      id
      name
      type
      amount
      currentValue
      profitability
      startDate
    }
  }
`;

export const GET_TOTAL_INVESTMENTS = gql`
  query GetTotalInvestments {
    totalInvestments
  }
`;

export const GET_USER_PROFILE = gql`
  query GetUserProfile {
    me {
      id
      name
      email
      role
      avatar
      createdAt
    }
  }
`;

export const UPDATE_PROFILE = gql`
  mutation UpdateProfile($name: String!, $email: String!) {
    updateProfile(name: $name, email: $email) {
      id
      name
      email
      avatar
    }
  }
`;

export const UPDATE_AVATAR = gql`
  mutation UpdateAvatar($avatar: String!) {
    updateAvatar(avatar: $avatar) {
      id
      avatar
    }
  }
`;

export const CHANGE_PASSWORD = gql`
  mutation ChangePassword($currentPassword: String!, $newPassword: String!) {
    changePassword(currentPassword: $currentPassword, newPassword: $newPassword)
  }
`;