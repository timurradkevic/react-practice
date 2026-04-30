/* eslint-disable jsx-a11y/accessible-emoji */
import React, { useState } from 'react';
import './App.scss';

import classNames from 'classnames';
import usersFromServer from './api/users';
import categoriesFromServer from './api/categories';
import productsFromServer from './api/products';

const products = productsFromServer.map(product => {
  const category =
    categoriesFromServer.find(cat => cat.id === product.categoryId) ?? null; // find by product.categoryId
  const user =
    category !== null
      ? (usersFromServer.find(us => us.id === category.ownerId) ?? null)
      : null; // find by category.ownerId

  return {
    ...product,
    category,
    user,
  };
});

export const App = () => {
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState([]);
  const [filterUser, setFilterUser] = useState([]);
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('');

  const handleSort = field => {
    if (sortField !== field) {
      setSortField(field);
      setSortOrder('asc');

      return;
    }

    if (sortOrder === 'asc') {
      setSortOrder('desc');

      return;
    }

    if (sortOrder === 'desc') {
      setSortField('');
      setSortOrder('');
    }
  };

  const handleSortIcon = field => {
    if (sortField !== field) {
      return 'fas fa-sort';
    }

    if (sortOrder === 'asc') {
      return 'fas fa-sort-up';
    }

    if (sortOrder === 'desc') {
      return 'fas fa-sort-down';
    }

    return 'fas fa-sort';
  };

  const toggleValue = (value, list, setList) => {
    if (list.includes(value)) {
      setList(list.filter(item => item !== value));
    } else {
      setList([...list, value]);
    }
  };

  const preparedProducts = products
    .filter(product => {
      return (
        (filterCategory.length === 0 ||
          filterCategory.includes(product.category.title)) &&
        (filterUser.length === 0 || filterUser.includes(product.user.name)) &&
        (!search.trim() ||
          product.name.toLowerCase().includes(search.toLowerCase().trim()))
      );
    })
    .toSorted((product1, product2) => {
      if (!sortField) {
        return 0;
      }

      const order = sortOrder === 'desc' ? -1 : 1;

      switch (sortField) {
        case 'id':
          return (product1.id - product2.id) * order;

        case 'product':
          return product1.name.localeCompare(product2.name) * order;

        case 'category':
          return (
            product1.category.title.localeCompare(product2.category.title) *
            order
          );

        case 'user':
          return product1.user.name.localeCompare(product2.user.name) * order;

        default:
          return 0;
      }
    });

  return (
    <div className="section">
      <div className="container">
        <h1 className="title">Product Categories</h1>

        <div className="block">
          <nav className="panel">
            <p className="panel-heading">Filters</p>

            <p className="panel-tabs has-text-weight-bold">
              <a
                data-cy="FilterAllUsers"
                href="#/"
                className={classNames({ 'is-active': filterUser.length === 0 })}
                onClick={event => {
                  event.preventDefault();
                  setFilterUser([]);
                }}
              >
                All
              </a>

              {usersFromServer.map(user => (
                <a
                  id={user.id}
                  data-cy="FilterUser"
                  href="#/"
                  className={classNames({
                    'is-active': filterUser.includes(user.name),
                  })}
                  onClick={event => {
                    event.preventDefault();
                    toggleValue(user.name, filterUser, setFilterUser);
                  }}
                >
                  {user.name}
                </a>
              ))}
            </p>

            <div className="panel-block">
              <p className="control has-icons-left has-icons-right">
                <input
                  data-cy="SearchField"
                  type="text"
                  className="input"
                  placeholder="Search"
                  value={search}
                  onChange={event => setSearch(event.target.value)}
                />

                <span className="icon is-left">
                  <i className="fas fa-search" aria-hidden="true" />
                </span>

                <span className="icon is-right">
                  {/* eslint-disable-next-line jsx-a11y/control-has-associated-label */}
                  {search !== '' && (
                    <button
                      data-cy="ClearButton"
                      type="button"
                      className="delete"
                      onClick={() => setSearch('')}
                    />
                  )}
                </span>
              </p>
            </div>

            <div className="panel-block is-flex-wrap-wrap">
              <a
                href="#/"
                data-cy="AllCategories"
                className={
                  filterCategory.length === 0
                    ? 'button is-success mr-6'
                    : 'button is-success mr-6 is-outlined'
                }
                onClick={event => {
                  event.preventDefault();
                  setFilterCategory([]);
                }}
              >
                All
              </a>

              {categoriesFromServer.map(category => (
                <a
                  id={category.id}
                  data-cy="Category"
                  className={
                    filterCategory.includes(category.title)
                      ? 'button mr-2 my-1 is-info'
                      : 'button mr-2 my-1'
                  }
                  href="#/"
                  onClick={event => {
                    event.preventDefault();
                    toggleValue(
                      category.title,
                      filterCategory,
                      setFilterCategory,
                    );
                  }}
                >
                  {category.title}
                </a>
              ))}
            </div>

            <div className="panel-block">
              <a
                data-cy="ResetAllButton"
                href="#/"
                className="button is-link is-outlined is-fullwidth"
                onClick={event => {
                  event.preventDefault();
                  setFilterCategory([]);
                  setFilterUser([]);
                  setSearch('');
                }}
              >
                Reset all filters
              </a>
            </div>
          </nav>
        </div>

        <div className="box table-container">
          {preparedProducts.length === 0 && (
            <p data-cy="NoMatchingMessage">
              No products matching selected criteria
            </p>
          )}

          {preparedProducts.length !== 0 && (
            <table
              data-cy="ProductTable"
              className="table is-striped is-narrow is-fullwidth"
            >
              <thead>
                <tr>
                  <th>
                    <span className="is-flex is-flex-wrap-nowrap">
                      ID
                      <a
                        href="#/"
                        onClick={event => {
                          event.preventDefault();
                          handleSort('id');
                        }}
                      >
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={handleSortIcon('id')}
                          />
                        </span>
                      </a>
                    </span>
                  </th>

                  <th>
                    <span className="is-flex is-flex-wrap-nowrap">
                      Product
                      <a
                        href="#/"
                        onClick={event => {
                          event.preventDefault();
                          handleSort('product');
                        }}
                      >
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={handleSortIcon('product')}
                          />
                        </span>
                      </a>
                    </span>
                  </th>

                  <th>
                    <span className="is-flex is-flex-wrap-nowrap">
                      Category
                      <a
                        href="#/"
                        onClick={event => {
                          event.preventDefault();
                          handleSort('category');
                        }}
                      >
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={handleSortIcon('category')}
                          />
                        </span>
                      </a>
                    </span>
                  </th>

                  <th>
                    <span className="is-flex is-flex-wrap-nowrap">
                      User
                      <a
                        href="#/"
                        onClick={event => {
                          event.preventDefault();
                          handleSort('user');
                        }}
                      >
                        <span className="icon">
                          <i
                            data-cy="SortIcon"
                            className={handleSortIcon('user')}
                          />
                        </span>
                      </a>
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {preparedProducts.map(product => (
                  <tr data-cy="Product" id={product.id}>
                    <td className="has-text-weight-bold" data-cy="ProductId">
                      {product.id}
                    </td>

                    <td data-cy="ProductName">{product.name}</td>
                    <td data-cy="ProductCategory">
                      {`${product.category.icon} - ${product.category.title}`}
                    </td>

                    <td
                      data-cy="ProductUser"
                      className={
                        product.user.sex === 'm'
                          ? 'has-text-link'
                          : 'has-text-danger'
                      }
                    >
                      {product.user.name}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
